// src/app/(dashboard)/courses/[courseId]/lessons/layout.tsx
import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { LessonSidebar } from './LessonSidebar'; // We will create this next

export default async function LessonsLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: { courseId: string };
}) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  // Security Check: Verify enrollment before showing any lesson content
  const { data: enrollment } = await supabase
    .from('enrollments')
    .select('course_id')
    .eq('user_id', user.id)
    .eq('course_id', params.courseId)
    .single();
    
  if (!enrollment) {
    redirect(`/courses/${params.courseId}`);
  }

  // Fetch all course content for the sidebar
  const { data: course } = await supabase
    .from('courses')
    .select(`*, modules (*, lessons (*))`)
    .eq('id', params.courseId)
    .single();

  // Fetch all user progress for this course
  const { data: progress } = await supabase
    .from('progress')
    .select('lesson_id')
    .eq('user_id', user.id)
    .in('lesson_id', course?.modules.flatMap(m => m.lessons.map(l => l.id)) || []);
  
  const completedLessons = new Set(progress?.map(p => p.lesson_id));

  if (!course) {
    redirect('/dashboard');
  }
  
  return (
    <div className="flex flex-1">
      <LessonSidebar course={course} completedLessons={completedLessons} />
      <main className="flex-1 p-8">
        {children}
      </main>
    </div>
  );
}