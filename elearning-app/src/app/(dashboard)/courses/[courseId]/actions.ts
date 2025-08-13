// src/app/(dashboard)/courses/[courseId]/actions.ts
'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

export async function handleEnrollment(courseId: number, userId: string) {
  const supabase = createClient();

  // Insert a new row into the enrollments table
  const { data, error } = await supabase
    .from('enrollments')
    .insert({
      course_id: courseId,
      user_id: userId,
    });

  if (error) {
    console.error('Error enrolling:', error);
    // You might want to handle this error more gracefully
    return;
  }

  // After enrolling, revalidate the path to update the UI
  // This tells Next.js to fetch the data for this page again
  revalidatePath(`/courses/${courseId}`);
  revalidatePath('/my-courses');
  
  // Optionally, redirect the user after enrolling
  // redirect('/my-courses');
}

import Razorpay from 'razorpay';

export async function createRazorpayOrder(courseId: number, userId: string) {
  const supabase = createClient();
  
  // 1. Get course price from your database
  const { data: course } = await supabase
    .from('courses')
    .select('price, title')
    .eq('id', courseId)
    .single();

  if (!course || !course.price) {
    throw new Error('Course not found or has no price.');
  }

  // 2. Initialize Razorpay
  const instance = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID!,
    key_secret: process.env.RAZORPAY_KEY_SECRET!,
  });

  // 3. Create an order
  const options = {
    amount: course.price, // amount in the smallest currency unit
    currency: "INR",
    receipt: `receipt_course_${courseId}`,
  };

  const order = await instance.orders.create(options);

  // 4. Create a pending payment record in your database
  await supabase.from('payments').insert({
    user_id: userId,
    course_id: courseId,
    razorpay_order_id: order.id,
    amount: course.price,
    status: 'created',
  });

  return { orderId: order.id, amount: order.amount, courseName: course.title };
}

export async function handlePostReview(
  courseId: number,
  userId: string,
  rating: number,
  comment: string
) {
  if (rating < 1 || rating > 5) {
    return { error: 'Invalid rating.' };
  }

  const supabase = createClient();
  
  // Security check: Verify enrollment on the server
  const { data: enrollment } = await supabase
    .from('enrollments')
    .select('course_id')
    .eq('user_id', userId)
    .eq('course_id', courseId)
    .single();

  if (!enrollment) {
    return { error: 'You must be enrolled to review this course.' };
  }

  // Upsert the review. This will create a new review or update an existing one.
  const { error } = await supabase
    .from('reviews')
    .upsert({
      course_id: courseId,
      user_id: userId,
      rating: rating,
      comment: comment,
    }, { onConflict: 'course_id, user_id' });

  if (error) {
    console.error("Error posting review:", error);
    return { error: 'Could not post your review.' };
  }

  revalidatePath(`/courses/${courseId}`);
  return { success: 'Review posted successfully!' };
}

