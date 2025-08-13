// src/app/(dashboard)/courses/[courseId]/lessons/[lessonId]/page.tsx
import { createClient } from '@/lib/supabase/server';
import { MarkCompleteButton } from './MarkCompleteButton';

export default async function LessonPage({ params }: { params: { courseId: string; lessonId: string } }) {
  const supabase = createClient();
  
  const { data: lesson } = await supabase
    .from('lessons')
    .select('*')
    .eq('id', params.lessonId)
    .single();

  if (!lesson) {
    return <div>Lesson not found.</div>;
  }

  const { data: { user } } = await supabase.auth.getUser();
  const { data: progressRecord } = await supabase
    .from('progress')
    .select('is_completed')
    .eq('user_id', user!.id)
    .eq('lesson_id', lesson.id)
    .single();
  
  const isCompleted = progressRecord?.is_completed || false;

  return (
    <div>
      {/* 👇 ADDED dark: class for the heading */}
      <h1 className="text-3xl font-bold mb-4 dark:text-white">{lesson.title}</h1>
      
      <div className="aspect-video bg-black rounded-lg mb-4">
        {lesson.video_url ? (
          <video key={lesson.video_url} controls className="w-full h-full" src={lesson.video_url} />
        ) : (
          // This part already works well in both modes since the background is black
          <div className="flex items-center justify-center h-full text-white">
            No video available for this lesson.
          </div>
        )}
      </div>

      <MarkCompleteButton
        lessonId={lesson.id}
        userId={user!.id}
        courseId={params.courseId}
        isCompleted={isCompleted}
      />
    </div>
  );
}