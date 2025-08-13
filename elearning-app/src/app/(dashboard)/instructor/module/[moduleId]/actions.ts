// src/app/(dashboard)/instructor/module/[moduleId]/actions.ts
'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

export async function handleAddLesson(
  moduleId: number,
  lessonTitle: string,
  currentLessonCount: number
) {
  if (!lessonTitle) return;

  const supabase = createClient();
  const { error } = await supabase
    .from('lessons')
    .insert({
      module_id: moduleId,
      title: lessonTitle,
      position: currentLessonCount + 1, // Add the new lesson at the end
    });

  if (error) {
    console.error("Error adding lesson:", error);
    return;
  }

  revalidatePath(`/instructor/module/${moduleId}`);
}

export async function handleFindOrCreateQuiz(moduleId: number) {
  const supabase = createClient();

  // 1. Check if a quiz already exists for this module
  let { data: quiz } = await supabase
    .from('quizzes')
    .select('id')
    .eq('module_id', moduleId)
    .single();

  // 2. If no quiz exists, create one
  if (!quiz) {
    const { data: newQuiz, error } = await supabase
      .from('quizzes')
      .insert({ module_id: moduleId, title: 'Module Quiz' }) // A default title
      .select('id')
      .single();

    if (error || !newQuiz) {
      console.error("Error creating quiz:", error);
      return;
    }
    quiz = newQuiz;
  }

  // 3. Redirect to the quiz management page
  redirect(`/instructor/quiz/${quiz.id}`);
}
