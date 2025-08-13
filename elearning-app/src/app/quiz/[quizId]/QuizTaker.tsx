// src/app/quiz/[quizId]/QuizTaker.tsx
'use client';

import { useState, useTransition } from 'react';
import type { Tables } from '@/types_db';
import { handleSubmitQuiz } from './actions';

type QuizData = Tables<'quizzes'> & {
  questions: (Tables<'questions'> & {
    options: Tables<'options'>[];
  })[];
};

export function QuizTaker({ quiz }: { quiz: QuizData }) {
  const [isPending, startTransition] = useTransition();
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const totalQuestions = quiz.questions.length;

  const handleAnswerChange = (questionId: number, optionId: number) => {
    setAnswers({ ...answers, [questionId]: String(optionId) });
  };

  const allQuestionsAnswered = Object.keys(answers).length === totalQuestions;

  return (
    <form action={() => startTransition(() => handleSubmitQuiz(quiz.id, answers))}>
      <div className="space-y-8">
        {quiz.questions
          .sort((a, b) => a.position - b.position)
          .map((question, index) => (
            <div key={question.id} className="p-6 bg-white rounded-lg shadow">
              <p className="font-bold text-lg mb-4">
                Question {index + 1}: {question.question_text}
              </p>
              <div className="space-y-3">
                {question.options.map((option) => (
                  <label key={option.id} className="flex items-center gap-3 p-3 border rounded-lg has-[:checked]:bg-blue-50 has-[:checked]:border-blue-500">
                    <input
                      type="radio"
                      name={`question-${question.id}`}
                      value={option.id}
                      onChange={() => handleAnswerChange(question.id, option.id)}
                      required
                      className="h-4 w-4"
                    />
                    <span>{option.option_text}</span>
                  </label>
                ))}
              </div>
            </div>
          ))}
      </div>
      <button
        type="submit"
        disabled={isPending || !allQuestionsAnswered}
        className="mt-8 w-full rounded-lg bg-green-600 px-4 py-3 font-bold text-white hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
      >
        {isPending ? 'Submitting...' : 'Submit Quiz'}
      </button>
      {!allQuestionsAnswered && (
        <p className="text-center text-sm text-red-500 mt-2">Please answer all questions before submitting.</p>
      )}
    </form>
  );
}