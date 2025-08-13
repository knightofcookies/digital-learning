// src/app/(dashboard)/courses/[courseId]/lessons/LessonSidebar.tsx
'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import type { Tables } from '@/types_db';

type CourseWithModulesAndLessons = Tables<'courses'> & {
  modules: (Tables<'modules'> & {
    lessons: Tables<'lessons'>[];
  })[];
};

export function LessonSidebar({
  course,
  completedLessons,
}: {
  course: CourseWithModulesAndLessons;
  completedLessons: Set<number>;
}) {
  const params = useParams();
  const activeLessonId = Number(params.lessonId);

  return (
    // 👇 ADDED dark: classes for the sidebar container
    <aside className="w-80 border-r border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-800 p-4 flex-shrink-0">
      {/* 👇 ADDED dark: class for the heading */}
      <h2 className="text-xl font-bold mb-4 dark:text-white">{course.title}</h2>
      <nav>
        <ul className="space-y-4">
          {course.modules
            .sort((a, b) => a.position - b.position)
            .map((module) => (
              <li key={module.id}>
                {/* 👇 ADDED dark: class for the module title */}
                <h3 className="font-bold mb-2 dark:text-gray-200">{module.title}</h3>
                <ul className="space-y-1 pl-2">
                  {module.lessons
                    .sort((a, b) => a.position - b.position)
                    .map((lesson) => {
                      const isActive = lesson.id === activeLessonId;
                      const isCompleted = completedLessons.has(lesson.id);
                      return (
                        <li key={lesson.id}>
                          <Link
                            href={`/courses/${course.id}/lessons/${lesson.id}`}
                            // 👇 UPDATED classes for active/inactive and dark mode states
                            className={`flex justify-between items-center rounded p-2 text-sm
                              ${
                                isActive
                                  ? 'bg-blue-100 text-blue-800 font-bold dark:bg-neutral-700 dark:text-white'
                                  : 'text-gray-700 hover:bg-gray-200 dark:text-gray-300 dark:hover:bg-neutral-700'
                              }
                            `}
                          >
                            <span>{lesson.title}</span>
                            {isCompleted && (
                              // This checkmark component already works well in both modes
                              <span className="text-xs text-white bg-green-500 font-bold py-1 px-2 rounded-full">
                                ✓
                              </span>
                            )}
                          </Link>
                        </li>
                      );
                    })}
                </ul>
              </li>
            ))}
        </ul>
      </nav>
    </aside>
  );
}