// src/app/(dashboard)/instructor/quiz/[quizId]/actions.ts
'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

export async function handleAddQuestion(
  quizId: number,
  questionText: string,
  currentQuestionCount: number
) {
  if (!questionText) return;

  const supabase = createClient();
  const { error } = await supabase
    .from('questions')
    .insert({
      quiz_id: quizId,
      question_text: questionText,
      position: currentQuestionCount + 1,
    });

  if (error) console.error("Error adding question:", error);
  revalidatePath(`/instructor/quiz/${quizId}`);
}

export async function handleAddOption(
  questionId: number,
  optionText: string,
  quizId: number // Pass quizId for revalidation
) {
  if (!optionText) return;

  const supabase = createClient();
  const { error } = await supabase
    .from('options')
    .insert({ question_id: questionId, option_text: optionText });

  if (error) console.error("Error adding option:", error);
  revalidatePath(`/instructor/quiz/${quizId}`);
}

export async function handleSetCorrectOption(
  questionId: number,
  optionId: number,
  quizId: number // Pass quizId for revalidation
) {
  const supabase = createClient();

  // In a transaction, set all other options to false, then the selected one to true
  const { error } = await supabase.rpc('set_correct_option', {
    q_id: questionId,
    o_id: optionId
  });

  if (error) console.error("Error setting correct option:", error);
  revalidatePath(`/instructor/quiz/${quizId}`);
}