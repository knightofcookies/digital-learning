// src/components/shared/UserNav.tsx
'use client';

import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { User } from "@supabase/supabase-js";
import Link from "next/link";

export function UserNav({ user }: { user: User | null }) {
  const router = useRouter();
  const supabase = createClient();

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push('/login');
    router.refresh();
  };

  if (!user) {
    return <div>Loading...</div>;
  }

  return (
    <div className="flex items-center gap-4">
      <span>{user.email}</span>
      <Link href="/profile" className="text-sm font-medium hover:underline">
        Profile
      </Link>
      <button
        onClick={handleSignOut}
        className="rounded bg-red-500 px-3 py-1 text-white hover:bg-red-600"
      >
        Log Out
      </button>
    </div>
  );
}