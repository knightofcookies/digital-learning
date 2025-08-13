// src/app/(dashboard)/instructor/page.tsx
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";

export default async function InstructorDashboard() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // Fetch the user's profile to check their role
  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  // This is a crucial security check
  if (profile?.role !== "instructor") {
    redirect("/dashboard"); // Redirect non-instructors
  }

  // Fetch courses created by this instructor
  const { data: courses } = await supabase
    .from("courses")
    .select("*")
    .eq("instructor_id", user.id);

  return (
    <div className="dark:bg-gray-900 dark:text-gray-100 p-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Instructor Dashboard</h1>
        <Link
          href="/instructor/create"
          className="bg-blue-600 text-white font-bold py-2 px-4 rounded hover:bg-blue-700"
        >
          + Create New Course
        </Link>
      </div>

      <h2 className="text-2xl font-semibold mb-4">Your Courses</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {courses && courses.length > 0 ? (
          courses.map((course) => (
            <Link
              key={course.id}
              href={`/instructor/edit/${course.id}`}
              className="block border rounded-lg p-4 shadow-md hover:shadow-lg transition-shadow bg-white dark:bg-gray-800 dark:border-gray-700"
            >
              <h3 className="text-xl font-semibold">{course.title}</h3>
              <p
                className={`text-sm ${
                  course.is_published ? "text-green-500" : "text-yellow-500"
                }`}
              >
                {course.is_published ? "Published" : "Draft"}
              </p>
              <p className="text-xs text-gray-400 mt-4">Click to manage</p>
            </Link>
          ))
        ) : (
          <p>You haven't created any courses yet.</p>
        )}
      </div>
    </div>
  );
}
