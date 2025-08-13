// src/app/(dashboard)/my-courses/page.tsx
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';

export default async function MyCoursesPage() {
  const supabase = createClient();

  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  // Fetch enrollments for the current user and get the related course data
  const { data: enrollments } = await supabase
    .from('enrollments')
    .select(`
      course_id,
      courses (*)
    `)
    .eq('user_id', user.id);

  // Extract the course data from the enrollments
  const courses = enrollments ? enrollments.map(e => e.courses) : [];

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">My Enrolled Courses</h1>
      {courses && courses.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.map((course) => (
            course && ( // Check if course data exists
              <div key={course.id} className="border rounded-lg p-4 shadow-md">
                <h2 className="text-xl font-semibold mb-2">{course.title}</h2>
                <p className="text-gray-600 mb-4">{course.description}</p>
                <Link
                  href={`/courses/${course.id}`}
                  className="bg-green-600 text-white font-bold py-2 px-4 rounded hover:bg-green-700"
                >
                  Continue Learning
                </Link>
              </div>
            )
          ))}
        </div>
      ) : (
        <div className="text-center py-10">
          <p className="mb-4">You haven't enrolled in any courses yet.</p>
          <Link
            href="/dashboard"
            className="bg-blue-600 text-white font-bold py-2 px-4 rounded hover:bg-blue-700"
          >
            Browse Courses
          </Link>
        </div>
      )}
    </div>
  );
}