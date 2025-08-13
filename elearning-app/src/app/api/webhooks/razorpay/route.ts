// src/app/api/webhooks/razorpay/route.ts
import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY! // Use the service role key for admin-level access
);

export async function POST(req: NextRequest) {
  const text = await req.text();
  const signature = req.headers.get('x-razorpay-signature');
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET!;

  // 1. Verify the signature
  const expectedSignature = crypto
    .createHmac('sha256', secret)
    .update(text)
    .digest('hex');

  if (signature !== expectedSignature) {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
  }

  const event = JSON.parse(text);

  // 2. Handle the 'payment.captured' event
  if (event.event === 'payment.captured') {
    const payment = event.payload.payment.entity;
    const orderId = payment.order_id;

    // 3. Update your payment record
    const { data: paymentRecord, error: paymentError } = await supabase
      .from('payments')
      .update({ 
        status: 'captured', 
        razorpay_payment_id: payment.id,
        razorpay_signature: signature 
      })
      .eq('razorpay_order_id', orderId)
      .select()
      .single();

    if (paymentError || !paymentRecord) {
        console.error('Error updating payment or payment record not found');
        return NextResponse.json({ error: 'Payment record not found' }, { status: 500 });
    }

    // 4. Enroll the user in the course
    await supabase.from('enrollments').insert({
      user_id: paymentRecord.user_id,
      course_id: paymentRecord.course_id,
    });
  }

  return NextResponse.json({ status: 'ok' });
}