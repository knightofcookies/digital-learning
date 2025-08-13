// src/app/(dashboard)/profile/page.tsx
import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { ProfileForm } from './ProfileForm';

export default async function ProfilePage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name')
    .eq('id', user.id)
    .single();

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Your Profile</h1>
      <ProfileForm user={user} profile={profile || { full_name: '' }}/>
    </div>
  );
}