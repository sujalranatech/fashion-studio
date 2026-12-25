import { NextResponse } from 'next/server';
import { getStripeInstance } from '@/lib/stripe';
import { connectToDatabase } from '@/lib/mongodb';
import { settlePayment } from '@/lib/payments';
import { confirmation } from '@/lib/checkout';
import { fail, HttpError, readJson, textField } from '@/lib/http';
export async function POST(request: Request) {
  try {
    const body = await readJson(request);
    const id = textField(body.sessionId, 'Payment session', 200);
    if (!id.startsWith('cs_') || id.startsWith('cs_test_sim_')) throw new HttpError(400, 'Invalid payment session.');
    const stripe = getStripeInstance();
    if (!stripe) throw new HttpError(503, 'Payment verification is temporarily unavailable.');
    const session = await stripe.checkout.sessions.retrieve(id);
    await connectToDatabase();
    const order = await settlePayment(session);
    if (!order) throw new HttpError(404, 'Order not found.');
    return NextResponse.json({ isOk: true, data: confirmation(order) });
  } catch (error) { return fail(error, 'payment.verify'); }
}
