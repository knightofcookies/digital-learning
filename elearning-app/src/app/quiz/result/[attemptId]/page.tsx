// src/app/quiz/result/[attemptId]/page.tsx
import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import Link from 'next/link';

export default async function QuizResultPage({ params }: { params: { attemptId: string } }) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect('/login');

  // Fetch the quiz attempt, ensuring it belongs to the current user
  const { data: attempt } = await supabase
    .from('quiz_attempts')
    .select(`*, quizzes(modules(course_id))`)
    .eq('id', params.attemptId)
    .eq('user_id', user.id)
    .single();

  if (!attempt) return <div>Result not found.</div>;

  return (
    <div className="flex flex-col items-center justify-center min-h-screen text-center p-4">
      <div className="p-10 bg-white rounded-lg shadow-2xl">
        <h1 className="text-2xl font-bold mb-4">Quiz Complete!</h1>
        <p className="text-lg mb-2">Your Score:</p>
        <p className="text-7xl font-bold mb-6 text-blue-600">{attempt.score}%</p>
        <Link 
          href={`/courses/${attempt.quizzes?.modules?.course_id}`}
          className="bg-blue-600 text-white font-bold py-3 px-6 rounded-lg text-lg hover:bg-blue-700"
        >
          Return to Course
        </Link>
      </div>
    </div>
  );
}