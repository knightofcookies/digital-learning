// src/app/(dashboard)/instructor/edit/[courseId]/page.tsx
import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { EditCourseForm } from './EditCourseForm'; // Import the new component

export default async function EditCoursePage({ params }: { params: { courseId: string } }) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  // Fetch the course details, and this time, also fetch its modules
  const { data: course } = await supabase
    .from('courses')
    .select(`
      *,
      modules (*)
    `)
    .eq('id', params.courseId)
    .single();

  if (!course || course.instructor_id !== user.id) {
    redirect('/instructor');
  }

  return <EditCourseForm course={course} />;
}