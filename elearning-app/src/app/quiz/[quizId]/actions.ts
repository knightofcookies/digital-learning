// src/app/quiz/[quizId]/actions.ts
'use server';

import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';

export async function handleSubmitQuiz(quizId: number, answers: Record<string, string>) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  // 1. Fetch the correct answers for the entire quiz
  const { data: correctOptions } = await supabase
    .from('options')
    .select('id, question_id')
    .eq('is_correct', true)
    .in('question_id', Object.keys(answers).map(Number));

  if (!correctOptions) {
    throw new Error('Could not fetch correct answers.');
  }

  // 2. Grade the quiz
  let score = 0;
  for (const correctOption of correctOptions) {
    if (String(correctOption.id) === answers[correctOption.question_id]) {
      score++;
    }
  }
  const percentageScore = Math.round((score / correctOptions.length) * 100);

  // 3. Save the attempt to the database
  const { data: attempt, error } = await supabase
    .from('quiz_attempts')
    .upsert({
      user_id: user.id,
      quiz_id: quizId,
      score: percentageScore,
    }, { onConflict: 'user_id, quiz_id' })
    .select('id')
    .single();

  if (error) {
    console.error("Error saving quiz attempt:", error);
    throw new Error('Could not save your attempt.');
  }

  // 4. Redirect to a results page
  redirect(`/quiz/result/${attempt.id}`);
}