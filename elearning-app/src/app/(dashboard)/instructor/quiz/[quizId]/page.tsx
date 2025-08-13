// src/app/(dashboard)/instructor/quiz/[quizId]/page.tsx
import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { ManageQuizForm } from './ManageQuizForm'; // Import the new component

export default async function ManageQuizPage({ params }: { params: { quizId: string } }) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect('/login');

  const { data: quiz } = await supabase
    .from('quizzes')
    .select(`*, modules(courses(instructor_id)), questions(*, options(*))`)
    .eq('id', params.quizId)
    .single();

  if (!quiz || quiz.modules?.courses?.instructor_id !== user.id) {
    redirect('/instructor');
  }

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Manage Quiz: {quiz.title}</h1>
      <ManageQuizForm quiz={quiz} />
    </div>
  );
}