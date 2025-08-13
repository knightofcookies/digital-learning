// src/components/shared/Sidebar.tsx
import Link from "next/link";

export function Sidebar() {
  return (
    <aside className="w-64 border-r bg-gray-50 p-4 flex-shrink-0 dark:bg-gray-800 dark:border-gray-700">
      <nav>
        <ul className="space-y-2">
          <li>
            <Link
              href="/dashboard"
              className="block rounded px-3 py-2 hover:bg-gray-200 dark:hover:bg-gray-700"
            >
              Dashboard
            </Link>
          </li>
          <li>
            <Link
              href="/my-courses"
              className="block rounded px-3 py-2 hover:bg-gray-200 dark:hover:bg-gray-700"
            >
              My Courses
            </Link>
          </li>
        </ul>
      </nav>
    </aside>
  );
}
