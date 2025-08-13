// src/app/(dashboard)/courses/[courseId]/page.tsx
import { redirect } from "next/navigation";
import Link from "next/link"; // Make sure Link is imported
import { createClient } from "@/lib/supabase/server";
import { EnrollButton } from "./EnrollButton";
import { ReviewForm } from "./ReviewForm";

export default async function CoursePage({
  params,
}: {
  params: { courseId: string };
}) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  console.log(params.courseId);

  let userReview = null;
  if (user) {
    const { data } = await supabase
      .from("reviews")
      .select("*")
      .eq("course_id", params.courseId)
      .eq("user_id", user.id)
      .single();
    userReview = data;
  }

  // --- No changes needed for this part ---
  const { data: course } = await supabase
    .from("courses")
    .select(
      `
      *,
      modules (
        *,
        lessons (*),
        quizzes (id)
      )
    `
    )
    .eq("id", params.courseId)
    .single();

  if (!course) {
    return <div>Course not found.</div>;
  }

  const { data: enrollment } = await supabase
    .from("enrollments")
    .select("course_id")
    .eq("user_id", user.id)
    .eq("course_id", params.courseId)
    .single();

  const isEnrolled = !!enrollment;

  // --- NEW: Fetch user progress for this course ---
  const { data: progress } = await supabase
    .from("progress")
    .select("lesson_id")
    .eq("user_id", user.id)
    .in(
      "lesson_id",
      course.modules.flatMap((m) => m.lessons.map((l) => l.id))
    );

  const { data: reviews } = await supabase
    .from("reviews")
    .select(`*, profiles(full_name, avatar_url)`) // Fetch reviewer's profile
    .eq("course_id", params.courseId);

  const { data: avgRatingData } = await supabase.rpc("get_average_rating", {
    p_course_id: params.courseId,
  });

  const avgRating = avgRatingData || 0;

  const completedLessons = new Set(progress?.map((p) => p.lesson_id));
  const totalLessons = course.modules.reduce(
    (acc, mod) => acc + mod.lessons.length,
    0
  );

  return (
    <div>
      {/* 👇 APPLY DARK MODE CLASSES HERE 👇 */}
      <div className="bg-gray-100 dark:bg-neutral-800 p-6 rounded-lg mb-6">
        <h1 className="text-4xl font-bold mb-2 dark:text-white">
          {course.title}
        </h1>

        <div className="flex items-center gap-2 mb-4">
          <span className="font-bold text-lg dark:text-gray-200">
            {avgRating.toFixed(1)}
          </span>
          <span className="text-yellow-500">★★★★★</span>
          <span className="text-gray-600 dark:text-gray-400">
            ({reviews?.length || 0} reviews)
          </span>
        </div>

        <p className="text-lg text-gray-700 dark:text-gray-300 mb-4">
          {course.description}
        </p>

        {isEnrolled && (
          <div className="mb-4">
            <p className="font-bold text-green-600 dark:text-green-400">
              You are enrolled. Progress: {completedLessons.size} /{" "}
              {totalLessons} lessons completed.
            </p>
          </div>
        )}

        {!isEnrolled && <EnrollButton courseId={course.id} userId={user.id} />}
      </div>

      <div>
        <h2 className="text-2xl font-semibold mb-4 dark:text-white">
          Course Content
        </h2>
        {course.modules.map((module) => (
          <div key={module.id} className="mb-4">
            {/* 👇 APPLY DARK MODE CLASSES HERE 👇 */}
            <h3 className="text-xl font-bold p-3 bg-gray-50 dark:bg-neutral-700 dark:text-white dark:border-neutral-600 rounded-t-lg border">
              {module.title}
              {module.quizzes.length > 0 && (
                <Link
                  href={`/quiz/${module.quizzes[0].id}`}
                  className="ml-4 text-sm font-bold py-1 px-3 rounded text-white bg-purple-600 hover:bg-purple-700"
                >
                  Take Quiz
                </Link>
              )}
            </h3>
            {/* 👇 APPLY DARK MODE CLASSES HERE 👇 */}
            <ul className="border border-t-0 rounded-b-lg dark:border-neutral-600">
              {module.lessons.map((lesson) => (
                <li
                  key={lesson.id}
                  className="flex justify-between items-center p-3 border-t dark:border-neutral-600"
                >
                  <Link
                    href={`/courses/${course.id}/lessons/${lesson.id}`}
                    className="hover:underline dark:text-gray-200 dark:hover:text-white"
                  >
                    {lesson.title}
                  </Link>
                  {completedLessons.has(lesson.id) && (
                    <span className="text-xs text-white bg-green-500 font-bold py-1 px-2 rounded-full">
                      ✓
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="max-w-3xl">
        <h2 className="text-2xl font-semibold mb-4 dark:text-white">
          Student Reviews
        </h2>

        {isEnrolled && (
          <ReviewForm
            courseId={course.id}
            userId={user!.id}
            existingReview={userReview}
          />
        )}

        <div className="space-y-4 mt-6">
          {reviews && reviews.length > 0 ? (
            reviews.map((review) => (
              // 👇 APPLY DARK MODE CLASSES HERE 👇
              <div
                key={review.id}
                className="p-4 border rounded-lg bg-white dark:bg-neutral-800 dark:border-neutral-700"
              >
                <div className="flex items-center mb-2">
                  <div className="font-bold dark:text-white">
                    {review.profiles?.full_name}
                  </div>
                  <div className="ml-auto text-yellow-500">
                    {"★".repeat(review.rating)}
                  </div>
                </div>
                <p className="text-gray-700 dark:text-gray-300">
                  {review.comment}
                </p>
              </div>
            ))
          ) : (
            <p className="dark:text-gray-400">
              No reviews yet. Be the first to leave one!
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
