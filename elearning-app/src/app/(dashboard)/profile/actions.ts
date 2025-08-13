// src/app/(dashboard)/profile/actions.ts
'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

export async function handleUpdateName(newName: string) {
  if (!newName) return { error: 'Name cannot be empty.' };

  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: 'You must be logged in to update your profile.' };

  const { error } = await supabase
    .from('profiles')
    .update({ full_name: newName })
    .eq('id', user.id);
  
  if (error) return { error: 'Could not update name.' };

  revalidatePath('/profile');
  return { success: 'Name updated successfully.' };
}

export async function handleUpdatePassword(newPassword: string) {
  if (!newPassword) return { error: 'Password cannot be empty.' };

  const supabase = createClient();
  const { error } = await supabase.auth.updateUser({ password: newPassword });

  if (error) return { error: 'Could not update password.' };
  
  return { success: 'Password updated successfully. Please log in again.' };
}