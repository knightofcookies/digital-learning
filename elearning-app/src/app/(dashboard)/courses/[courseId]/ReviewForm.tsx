// src/app/(dashboard)/courses/[courseId]/ReviewForm.tsx
'use client';

import { useState, useTransition } from 'react';
import { handlePostReview } from './actions';
import type { Tables } from '@/types_db';

export function ReviewForm({
  courseId,
  userId,
  existingReview,
}: {
  courseId: number;
  userId: string;
  existingReview: Tables<'reviews'> | null;
}) {
  const [isPending, startTransition] = useTransition();
  const [rating, setRating] = useState(existingReview?.rating || 0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState(existingReview?.comment || '');

  const handleSubmit = () => {
    startTransition(async () => {
      await handlePostReview(courseId, userId, rating, comment);
    });
  };

  return (
    // 👇 ADDED dark: classes for the container
    <div className="p-6 bg-white dark:bg-neutral-800 rounded-lg shadow-md mb-6 border dark:border-neutral-700">
      {/* 👇 ADDED dark: class for the heading */}
      <h3 className="text-xl font-semibold mb-4 dark:text-white">
        {existingReview ? 'Update Your Review' : 'Leave a Review'}
      </h3>
      <div className="flex items-center mb-4">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => setRating(star)}
            onMouseEnter={() => setHoverRating(star)}
            onMouseLeave={() => setHoverRating(0)}
            className="text-3xl"
          >
            <span
              className={
                star <= (hoverRating || rating)
                  ? 'text-yellow-500' // Selected star color works for both modes
                  : 'text-gray-300 dark:text-gray-600' // 👇 ADJUSTED unselected star color for dark mode
              }
            >
              ★
            </span>
          </button>
        ))}
      </div>
      <textarea
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        placeholder="Share your thoughts about the course..."
        rows={4}
        // 👇 ADDED dark: classes for the textarea
        className="w-full rounded-md border border-gray-300 dark:border-neutral-600 dark:bg-neutral-700 dark:text-gray-200 dark:placeholder-gray-400 p-2 mb-4 focus:border-blue-500 focus:ring-blue-500"
      />
      <button
        onClick={handleSubmit}
        disabled={isPending || rating === 0}
        // 👇 Adjusted disabled state for better visibility in dark mode
        className="font-bold py-2 px-4 rounded text-white bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 dark:disabled:bg-gray-500"
      >
        {isPending ? 'Posting...' : 'Post Review'}
      </button>
    </div>
  );
}