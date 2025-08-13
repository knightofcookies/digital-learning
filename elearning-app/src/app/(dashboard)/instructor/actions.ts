// src/app/(dashboard)/instructor/actions.ts
'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

interface CourseData {
  title: string;
  description: string;
}

export async function handleCreateCourse(courseData: CourseData) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  // Insert a new course with the current user as the instructor
  const { data, error } = await supabase
    .from('courses')
    .insert({
      title: courseData.title,
      description: courseData.description,
      instructor_id: user.id,
    })
    .select() // Return the newly created course
    .single();

  if (error) {
    console.error('Error creating course:', error);
    return;
  }

  // Revalidate the instructor dashboard to show the new course
  revalidatePath('/instructor');

  // Redirect to the new course's management page (which we can build later)
  redirect(`/instructor/edit/${data.id}`);
}