// src/app/(dashboard)/courses/[courseId]/lessons/[lessonId]/MarkCompleteButton.tsx
'use client';

import { useTransition } from 'react';
import { markLessonComplete } from './actions';

export function MarkCompleteButton({
  lessonId,
  userId,
  courseId,
  isCompleted,
}: {
  lessonId: number;
  userId: string;
  courseId: string;
  isCompleted: boolean;
}) {
  const [isPending, startTransition] = useTransition();

  const handleClick = () => {
    startTransition(async () => {
      await markLessonComplete(lessonId, userId, courseId);
    });
  };

  return (
    <button
      onClick={handleClick}
      disabled={isPending || isCompleted}
      className={`mt-4 w-full rounded-lg px-4 py-3 font-bold text-white transition-colors
        ${isCompleted 
          ? 'bg-green-600 cursor-not-allowed' 
          : 'bg-blue-600 hover:bg-blue-700'
        }
        ${isPending ? 'opacity-50' : 'opacity-100'}`}
    >
      {isPending 
        ? 'Marking...' 
        : isCompleted 
        ? '✓ Completed' 
        : 'Mark as Complete'}
    </button>
  );
}