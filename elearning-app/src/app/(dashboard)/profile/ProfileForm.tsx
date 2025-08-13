// src/app/(dashboard)/profile/ProfileForm.tsx
'use client';

import { useState, useTransition } from 'react';
import { handleUpdateName, handleUpdatePassword } from './actions';
import type { User } from '@supabase/supabase-js';

export function ProfileForm({ user, profile }: { user: User; profile: { full_name: string | null } }) {
  const [isPending, startTransition] = useTransition();
  const [name, setName] = useState(profile.full_name || '');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');

  const onUpdateName = () => {
    setMessage('');
    startTransition(async () => {
      const result = await handleUpdateName(name);
      setMessage(result.success || result.error || '');
    });
  };
  
  const onUpdatePassword = () => {
    setMessage('');
    startTransition(async () => {
      const result = await handleUpdatePassword(password);
      setMessage(result.success || result.error || '');
      if (result.success) setPassword('');
    });
  };

  return (
    <div className="max-w-2xl space-y-8">
      {message && <p className="p-3 bg-gray-100 rounded-md text-center font-semibold">{message}</p>}
      
      {/* Update Name Form */}
      <div className="p-6 bg-white rounded-lg shadow-md">
        <h2 className="text-2xl font-semibold mb-4">Update Your Name</h2>
        <div className="flex gap-2">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="flex-grow rounded-md border p-2"
          />
          <button onClick={onUpdateName} disabled={isPending} className="font-bold py-2 px-4 rounded text-white bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400">
            {isPending ? 'Saving...' : 'Save Name'}
          </button>
        </div>
      </div>
      
      {/* Update Password Form */}
      <div className="p-6 bg-white rounded-lg shadow-md">
        <h2 className="text-2xl font-semibold mb-4">Update Password</h2>
        <div className="flex gap-2">
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="New Password"
            className="flex-grow rounded-md border p-2"
          />
          <button onClick={onUpdatePassword} disabled={isPending} className="font-bold py-2 px-4 rounded text-white bg-green-600 hover:bg-green-700 disabled:bg-gray-400">
            {isPending ? 'Saving...' : 'Save Password'}
          </button>
        </div>
      </div>
    </div>
  );
}