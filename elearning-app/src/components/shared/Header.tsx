// src/components/shared/Header.tsx
import { createClient } from "@/lib/supabase/server";
import { UserNav } from "./UserNav";
import Link from "next/link"; // Make sure Link is imported

export async function Header() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // --- NEW: Fetch profile to check role ---
  let profile = null;
  if (user) {
    const { data } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();
    profile = data;
  }

  return (
    <header className="flex h-16 items-center border-b bg-gray-50 px-6 dark:bg-gray-800 dark:border-gray-700">
      <Link href="/dashboard" className="text-lg font-bold">
        MyE-Learning
      </Link>

      {/* --- NEW: Conditionally render instructor link --- */}
      {profile?.role === "instructor" && (
        <Link href="/instructor" className="ml-6 font-semibold hover:underline">
          Instructor Dashboard
        </Link>
      )}

      <div className="ml-auto">
        <UserNav user={user} />
      </div>
    </header>
  );
}
