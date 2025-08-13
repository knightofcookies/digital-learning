// src/app/(dashboard)/instructor/module/[moduleId]/page.tsx
import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { ManageLessonsForm } from './ManageLessonsForm'; // Import the new component

export default async function ManageModulePage({ params }: { params: { moduleId: string } }) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  // Fetch the module, its parent course, and its lessons
  const { data: module } = await supabase
    .from('modules')
    .select(`
      *,
      lessons (*),
      courses ( instructor_id )
    `)
    .eq('id', params.moduleId)
    .single();

  // Security checks
  if (!module || module.courses?.instructor_id !== user.id) {
    redirect('/instructor');
  }

  return (
    <div>
      <h1 className="text-3xl font-bold mb-2">Manage: {module.title}</h1>
      <p className="mb-6 text-gray-500">Add, edit, and reorder lessons for this module.</p>
      <ManageLessonsForm module={module} />
    </div>
  );
}