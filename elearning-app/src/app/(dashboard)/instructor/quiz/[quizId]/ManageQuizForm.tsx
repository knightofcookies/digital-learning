// src/app/(dashboard)/instructor/quiz/[quizId]/ManageQuizForm.tsx
'use client';

import { useState, useTransition } from 'react';
import type { Tables } from '@/types_db';
import { handleAddQuestion, handleAddOption, handleSetCorrectOption } from './actions';

type QuizData = Tables<'quizzes'> & {
  questions: (Tables<'questions'> & {
    options: Tables<'options'>[];
  })[];
};

export function ManageQuizForm({ quiz }: { quiz: QuizData }) {
  const [isPending, startTransition] = useTransition();
  const [newQuestion, setNewQuestion] = useState('');

  return (
    <div>
      {/* Form to add a new question */}
      <div className="mb-8 p-6 bg-white rounded-lg shadow-md">
        <h2 className="text-2xl font-semibold mb-4">Add New Question</h2>
        <form
          action={() => {
            startTransition(() => handleAddQuestion(quiz.id, newQuestion, quiz.questions.length));
            setNewQuestion('');
          }}
          className="flex gap-2"
        >
          <input
            type="text"
            name="questionText"
            value={newQuestion}
            onChange={(e) => setNewQuestion(e.target.value)}
            placeholder="e.g., What is a React component?"
            required
            className="flex-grow rounded-md border p-2"
          />
          <button type="submit" disabled={isPending} className="...">
            {isPending ? 'Adding...' : 'Add Question'}
          </button>
        </form>
      </div>

      {/* Display existing questions and forms to add options */}
      <div className="space-y-6">
        {quiz.questions
          .sort((a, b) => a.position - b.position)
          .map((question) => (
            <div key={question.id} className="p-4 bg-white rounded-lg shadow">
              <p className="font-bold">{question.question_text}</p>
              
              {/* Form to add a new option to this question */}
              <form
                action={(formData) => {
                  startTransition(() => handleAddOption(question.id, formData.get('optionText') as string, quiz.id));
                  (document.getElementById(`option-form-${question.id}`) as HTMLFormElement)?.reset();
                }}
                id={`option-form-${question.id}`}
                className="flex gap-2 mt-4"
              >
                <input type="text" name="optionText" placeholder="New answer option" required className="flex-grow rounded-md border p-2" />
                <button type="submit" disabled={isPending} className="...">Add Option</button>
              </form>

              {/* List of options for this question */}
              <ul className="pl-6 mt-4 space-y-2">
                {question.options.map((option) => (
                  <li key={option.id} className="flex items-center justify-between">
                    <span className={option.is_correct ? 'text-green-600 font-semibold' : ''}>
                      {option.option_text}
                    </span>
                    {!option.is_correct && (
                      <button
                        onClick={() => startTransition(() => handleSetCorrectOption(question.id, option.id, quiz.id))}
                        disabled={isPending}
                        className="text-xs font-bold text-blue-600 hover:underline"
                      >
                        Mark as Correct
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
      </div>
    </div>
  );
}