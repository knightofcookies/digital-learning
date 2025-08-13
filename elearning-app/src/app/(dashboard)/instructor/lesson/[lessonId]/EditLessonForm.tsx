// src/app/(dashboard)/instructor/lesson/[lessonId]/EditLessonForm.tsx
'use client';

import { useState, useTransition } from 'react';
import type { Tables } from '@/types_db';
import { createClient } from '@/lib/supabase/client'; // Use client for uploads
import { handleUpdateLesson } from './actions';

export function EditLessonForm({
  lesson,
  courseId, // We need courseId to create the upload path
}: {
  lesson: Tables<'lessons'>;
  courseId: number;
}) {
  const supabase = createClient();
  const [isPending, startTransition] = useTransition();
  const [title, setTitle] = useState(lesson.title);
  const [videoUrl, setVideoUrl] = useState(lesson.video_url || '');

  // New state for file upload
  const [file, setFile] = useState<File | null>(null);
  const [uploadStatus, setUploadStatus] = useState('');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    let finalVideoUrl = videoUrl;

    // --- NEW UPLOAD LOGIC ---
    if (file) {
      setUploadStatus('Uploading...');
      const filePath = `${courseId}/${lesson.id}/${file.name}`;

      const { error: uploadError } = await supabase.storage
        .from('lesson-videos')
        .upload(filePath, file, {
          upsert: true, // Overwrite file if it exists
        });

      if (uploadError) {
        setUploadStatus(`Upload Error: ${uploadError.message}`);
        return;
      }

      // Get the public URL of the uploaded file
      const { data: urlData } = supabase.storage
        .from('lesson-videos')
        .getPublicUrl(filePath);

      finalVideoUrl = urlData.publicUrl;
      setUploadStatus('Upload Complete!');
    }
    // --- END UPLOAD LOGIC ---

    startTransition(async () => {
      await handleUpdateLesson(lesson.id, { title, video_url: finalVideoUrl });
    });
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-xl flex flex-col gap-6">
      <div>
        <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
          Lesson Title
        </label>
        <input
          id="title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          className="w-full rounded-md border border-gray-300 p-2"
        />
      </div>

      <div>
        <label htmlFor="video_upload" className="block text-sm font-medium text-gray-700 mb-1">
          Upload New Video
        </label>
        <input
          id="video_upload"
          type="file"
          accept="video/*"
          onChange={handleFileChange}
          className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
        />
        {uploadStatus && <p className="text-sm text-green-600 mt-2">{uploadStatus}</p>}
        {videoUrl && (
          <p className="text-xs text-gray-500 mt-2">
            Current video is available. Uploading a new file will replace it.
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={isPending}
        className={`w-full md:w-auto self-start rounded-lg bg-green-600 px-4 py-3 font-bold text-white hover:bg-green-700 ${isPending ? 'opacity-50' : ''}`}
      >
        {isPending ? 'Saving...' : 'Save Changes'}
      </button>
    </form>
  );
}