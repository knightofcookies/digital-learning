// src/app/(dashboard)/instructor/edit/[courseId]/EditCourseForm.tsx
"use client";

import { useState, useTransition } from "react";
import type { Tables } from "@/types_db"; // Assuming you have types from Supabase CLI
import { handlePublishToggle, handleAddModule } from "./actions";
import Link from "next/link";

// We define a more detailed type for the course object passed as a prop
type CourseWithModules = Tables<"courses"> & {
  modules: Tables<"modules">[];
};

export function EditCourseForm({ course }: { course: CourseWithModules }) {
  const [isPublishPending, startPublishTransition] = useTransition();
  const [isModulePending, startModuleTransition] = useTransition();
  const [newModuleTitle, setNewModuleTitle] = useState("");

  const onPublishToggle = () => {
    startPublishTransition(() => {
      handlePublishToggle(course.id, course.is_published);
    });
  };

  const onAddModule = (e: React.FormEvent) => {
    e.preventDefault();
    startModuleTransition(() => {
      handleAddModule(course.id, newModuleTitle, course.modules.length);
      setNewModuleTitle(""); // Reset input field
    });
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Edit: {course.title}</h1>
        <button
          onClick={onPublishToggle}
          disabled={isPublishPending}
          className={`font-bold py-2 px-4 rounded text-white
            ${
              course.is_published
                ? "bg-yellow-500 hover:bg-yellow-600"
                : "bg-green-500 hover:bg-green-600"
            }
            ${isPublishPending ? "opacity-50" : ""}`}
        >
          {isPublishPending
            ? "Updating..."
            : course.is_published
            ? "Unpublish"
            : "Publish"}
        </button>
      </div>

      {/* Form to add a new module */}
      <div className="mb-8 p-6 bg-white rounded-lg shadow-md">
        <h2 className="text-2xl font-semibold mb-4">Add New Module</h2>
        <form onSubmit={onAddModule} className="flex gap-2">
          <input
            type="text"
            value={newModuleTitle}
            onChange={(e) => setNewModuleTitle(e.target.value)}
            placeholder="e.g., Module 1: Introduction"
            required
            className="flex-grow rounded-md border border-gray-300 p-2 focus:border-blue-500 focus:ring-blue-500"
          />
          <button
            type="submit"
            disabled={isModulePending}
            className={`font-bold py-2 px-4 rounded text-white bg-blue-600 hover:bg-blue-700 ${
              isModulePending ? "opacity-50" : ""
            }`}
          >
            {isModulePending ? "Adding..." : "Add Module"}
          </button>
        </form>
      </div>

      {/* Display existing modules */}
      <div>
        <h2 className="text-2xl font-semibold mb-4">Existing Modules</h2>
        <ul className="space-y-4">
          {course.modules
            .sort((a, b) => a.position - b.position)
            .map((module) => (
              <li
                key={module.id}
                className="p-4 bg-gray-100 rounded-lg shadow-sm"
              >
                {/* 👇 UPDATE THIS PART 👇 */}
                <Link
                  href={`/instructor/module/${module.id}`}
                  className="font-bold text-lg hover:underline"
                >
                  {module.title}
                </Link>
              </li>
            ))}
        </ul>
      </div>
    </div>
  );
}
