// src/app/(dashboard)/instructor/edit/[courseId]/actions.ts
'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

// Action to publish or unpublish a course
export async function handlePublishToggle(courseId: number, currentState: boolean) {
  const supabase = createClient();
  const { error } = await supabase
    .from('courses')
    .update({ is_published: !currentState })
    .eq('id', courseId);

  if (error) {
    console.error("Error updating publish status:", error);
    return;
  }

  revalidatePath(`/instructor/edit/${courseId}`);
  revalidatePath('/instructor');
  revalidatePath('/dashboard');
}

// Action to add a new module to a course
export async function handleAddModule(courseId: number, moduleTitle: string, currentModuleCount: number) {
  if (!moduleTitle) return; // Don't add empty modules

  const supabase = createClient();
  const { error } = await supabase
    .from('modules')
    .insert({
      course_id: courseId,
      title: moduleTitle,
      position: currentModuleCount + 1, // Add the new module at the end
    });

  if (error) {
    console.error("Error adding module:", error);
    return;
  }

  revalidatePath(`/instructor/edit/${courseId}`);
}