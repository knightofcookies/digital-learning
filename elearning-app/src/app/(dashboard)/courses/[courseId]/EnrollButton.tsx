// src/app/(dashboard)/courses/[courseId]/EnrollButton.tsx
'use client';

import { createRazorpayOrder } from './actions';
import Script from 'next/script';

export function EnrollButton({ 
  courseId, 
  userId, 
  userEmail, 
  userName 
}: { 
  courseId: number; 
  userId: string;
  userEmail: string;
  userName: string;
}) {
  const handlePayment = async () => {
    try {
      const { orderId, amount, courseName } = await createRazorpayOrder(courseId, userId);

      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID, // Enter the Key ID generated from the Dashboard
        amount: amount,
        currency: "INR",
        name: "MyE-Learning",
        description: `Test Transaction for ${courseName}`,
        order_id: orderId,
        // The handler function is important, but we will rely on webhooks for enrollment
        handler: function (response: any){
            // This is mainly for UI feedback; the real logic is in the webhook
            alert("Payment successful! You will be enrolled shortly.");
        },
        prefill: {
            name: userName,
            email: userEmail,
        },
        theme: {
            color: "#3399cc"
        }
      };
      
      const rzp1 = new (window as any).Razorpay(options);
      rzp1.open();

    } catch (error) {
      console.error(error);
      alert("Error initiating payment.");
    }
  };

  return (
    <>
      {/* This script loads the Razorpay checkout library */}
      <Script
        id="razorpay-checkout-js"
        src="https://checkout.razorpay.com/v1/checkout.js"
      />
      <button
        onClick={handlePayment}
        className="bg-blue-600 text-white font-bold py-3 px-6 rounded-lg text-lg hover:bg-blue-700"
      >
        Enroll Now
      </button>
    </>
  );
}