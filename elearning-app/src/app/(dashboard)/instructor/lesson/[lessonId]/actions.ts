// src/app/(dashboard)/instructor/lesson/[lessonId]/actions.ts
'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

interface LessonData {
  title: string;
  video_url: string;
}

export async function handleUpdateLesson(lessonId: number, lessonData: LessonData) {
  const supabase = createClient();
  const { error } = await supabase
    .from('lessons')
    .update({
      title: lessonData.title,
      video_url: lessonData.video_url,
    })
    .eq('id', lessonId);

  if (error) {
    console.error("Error updating lesson:", error);
    return { error: error.message };
  }

  revalidatePath(`/instructor/lesson/${lessonId}`);
  return { success: true };
}