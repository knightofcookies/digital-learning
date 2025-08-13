// src/app/(main)/page.tsx
import Link from 'next/link';

export default function HomePage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen text-center p-4">
      <h1 className="text-5xl font-bold mb-4">
        Welcome to MyE-Learning
      </h1>
      <p className="text-xl text-gray-600 mb-8">
        Your journey to knowledge begins here. Access hundreds of courses on demand.
      </p>
      <div>
        <Link 
          href="/dashboard" 
          className="bg-blue-600 text-white font-bold py-3 px-6 rounded-lg text-lg hover:bg-blue-700 transition-colors"
        >
          Explore Courses
        </Link>
      </div>
    </div>
  );
}