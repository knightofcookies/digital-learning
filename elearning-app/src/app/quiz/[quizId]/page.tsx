// src/app/quiz/[quizId]/page.tsx
import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { QuizTaker } from './QuizTaker';

export default async function QuizPage({ params }: { params: { quizId: string } }) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect('/login');

  // Fetch quiz, ensuring not to fetch correct answers to the client
  const { data: quiz } = await supabase
    .from('quizzes')
    .select(`*, questions(*, options(id, option_text))`)
    .eq('id', params.quizId)
    .single();

  if (!quiz) return <div>Quiz not found.</div>;

  return (
    <div className="max-w-3xl mx-auto py-8">
      <h1 className="text-3xl font-bold mb-6 text-center">{quiz.title}</h1>
      <QuizTaker quiz={quiz} />
    </div>
  );
}