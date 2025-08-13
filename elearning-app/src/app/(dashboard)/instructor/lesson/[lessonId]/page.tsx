// src/app/(dashboard)/instructor/lesson/[lessonId]/page.tsx
import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { EditLessonForm } from './EditLessonForm';

export default async function EditLessonPage({ params }: { params: { lessonId: string } }) {
  const supabase = createClient();
  // ... (user check)

  const { data: lesson } = await supabase
    .from('lessons')
    .select(`*, modules ( course_id, courses ( instructor_id ) )`) // Fetch course_id
    .eq('id', params.lessonId)
    .single();

  // ... (security checks)

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Edit Lesson</h1>
      {/* 👇 PASS courseId TO THE FORM 👇 */}
      <EditLessonForm lesson={lesson} courseId={lesson.modules!.course_id} />
    </div>
  );
}