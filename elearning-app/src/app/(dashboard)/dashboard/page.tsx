// src/app/(dashboard)/dashboard/page.tsx
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { SearchInput } from './SearchInput'; // Import the new component

// The page now accepts searchParams as a prop
export default async function DashboardPage({
  searchParams,
}: {
  searchParams?: {
    search?: string;
  };
}) {
  const supabase = createClient();
  // ... (user check)

  const searchQuery = searchParams?.search || '';

  // --- UPDATE THE QUERY ---
  let query = supabase
    .from('courses')
    .select('*')
    .eq('is_published', true);

  // If there's a search query, add a filter
  if (searchQuery) {
    // .ilike() is a case-insensitive "like" search
    query = query.ilike('title', `%${searchQuery}%`);
  }

  const { data: courses } = await query;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Available Courses</h1>
      </div>
      
      {/* 👇 ADD THE SEARCH INPUT COMPONENT 👇 */}
      <SearchInput />

      {courses && courses.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.map((course) => (
            <div key={course.id} className="border rounded-lg p-4 shadow-md">
              <h2 className="text-xl font-semibold mb-2">{course.title}</h2>
              <p className="text-gray-600 mb-4">{course.description}</p>
              <Link
                href={`/courses/${course.id}`}
                className="bg-blue-600 text-white font-bold py-2 px-4 rounded hover:bg-blue-700"
              >
                View Course
              </Link>
            </div>
          ))}
        </div>
      ) : (
        <p>No courses found for your search. Try another term!</p>
      )}
    </div>
  );
}