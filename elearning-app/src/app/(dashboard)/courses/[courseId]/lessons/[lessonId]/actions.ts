// src/app/(dashboard)/courses/[courseId]/lessons/[lessonId]/actions.ts
'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

export async function markLessonComplete(
  lessonId: number,
  userId: string,
  courseId: string
) {
  const supabase = createClient();

  const { error } = await supabase
    .from('progress')
    .upsert(
      {
        lesson_id: lessonId,
        user_id: userId,
        is_completed: true,
      },
      { onConflict: 'lesson_id, user_id' } // If a row with this combo exists, it will be updated
    );

  if (error) {
    console.error('Error marking lesson complete:', error);
    return;
  }

  // Revalidate paths to update the UI instantly
  revalidatePath(`/courses/${courseId}/lessons/${lessonId}`);
  revalidatePath(`/courses/${courseId}`);
}