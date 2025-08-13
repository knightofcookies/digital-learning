// src/app/(dashboard)/instructor/module/[moduleId]/ManageLessonsForm.tsx
"use client";

import { useState, useTransition } from "react";
import type { Tables } from "@/types_db";
import Link from "next/link";
import { handleAddLesson, handleFindOrCreateQuiz } from './actions';

type ModuleWithLessons = Tables<"modules"> & {
  lessons: Tables<"lessons">[];
};

export function ManageLessonsForm({ module }: { module: ModuleWithLessons }) {
  const [isPending, startTransition] = useTransition();
  const [newLessonTitle, setNewLessonTitle] = useState("");

  const onAddLesson = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(() => {
      handleAddLesson(module.id, newLessonTitle, module.lessons.length);
      setNewLessonTitle("");
    });
  };

  return (
    <div>
      {/* 👇 ADD THIS NEW SECTION FOR THE QUIZ 👇 */}
      <div className="mb-8 p-6 bg-white rounded-lg shadow-md">
        <h2 className="text-2xl font-semibold mb-4">Module Quiz</h2>
        <form action={() => handleFindOrCreateQuiz(module.id)}>
          <button
            type="submit"
            className="font-bold py-2 px-4 rounded text-white bg-purple-600 hover:bg-purple-700"
          >
            Manage Quiz
          </button>
        </form>
      </div>
      <div className="mb-8 p-6 bg-white rounded-lg shadow-md">
        <h2 className="text-2xl font-semibold mb-4">Add New Lesson</h2>
        <form onSubmit={onAddLesson} className="flex gap-2">
          <input
            type="text"
            value={newLessonTitle}
            onChange={(e) => setNewLessonTitle(e.target.value)}
            placeholder="e.g., Lesson 1: Your First Component"
            required
            className="flex-grow rounded-md border border-gray-300 p-2 focus:border-blue-500 focus:ring-blue-500"
          />
          <button
            type="submit"
            disabled={isPending}
            className={`font-bold py-2 px-4 rounded text-white bg-blue-600 hover:bg-blue-700 ${
              isPending ? "opacity-50" : ""
            }`}
          >
            {isPending ? "Adding..." : "Add Lesson"}
          </button>
        </form>
      </div>

      <div>
        <h2 className="text-2xl font-semibold mb-4">Existing Lessons</h2>
        <ul className="space-y-2">
          {module.lessons
            .sort((a, b) => a.position - b.position)
            .map((lesson) => (
              <li key={lesson.id} className="p-3 bg-white rounded-md shadow-sm">
                <Link
                  href={`/instructor/lesson/${lesson.id}`}
                  className="block p-3 bg-white rounded-md shadow-sm hover:bg-gray-50"
                >
                  {lesson.title}
                </Link>
              </li>
            ))}
        </ul>
      </div>
    </div>
  );
}
