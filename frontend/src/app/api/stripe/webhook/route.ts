import { NextResponse } from 'next/server';
import { getStripeInstance } from '@/lib/stripe';
import { connectToDatabase } from '@/lib/mongodb';
import { settlePayment } from '@/lib/payments';
import { cancelOrder } from '@/lib/checkout';
import { fail, HttpError } from '@/lib/http';
import Order from '@/models/Order';
import type Stripe from 'stripe';
export async function POST(request: Request) {
  try {
    const stripe = getStripeInstance();
    const secret = process.env.STRIPE_WEBHOOK_SECRET;
    const signature = request.headers.get('stripe-signature');
    if (!stripe || !secret) throw new HttpError(503, 'Payment webhook is not configured.');
    if (!signature) throw new HttpError(400, 'Missing payment signature.');
    const raw = await request.text();
    if (raw.length > 1000000) throw new HttpError(413, 'Webhook is too large.');
    let event: Stripe.Event;
    try { event = stripe.webhooks.constructEvent(raw, signature, secret); }
    catch { throw new HttpError(400, 'Invalid payment signature.'); }
    await connectToDatabase();
    if (event.type === 'checkout.session.completed' || event.type === 'checkout.session.async_payment_succeeded') {
      const session = event.data.object as Stripe.Checkout.Session;
      if (session.payment_status === 'paid') {
        try { await settlePayment(session); }
        catch (error) {
          if (!(error instanceof HttpError && error.status === 409)) throw error;
          // A cancelled order with a late payment is logged for a refund; never fulfil it.
          const order = await Order.findOne({ stripeSessionId: session.id, status: 'CANCELLED', paymentStatus: 'PAID' });
          if (!order) throw error;
        }
      }
    }
    if (event.type === 'checkout.session.expired' || event.type === 'checkout.session.async_payment_failed') {
      const session = event.data.object as Stripe.Checkout.Session;
      const order = await Order.findOne({ stripeSessionId: session.id, status: 'PENDING', paymentStatus: { $ne: 'PAID' } });
      if (order) {
        try { await cancelOrder(order.orderId, 'Stripe expired payment', undefined, 'PENDING'); }
        catch (error) { if (!(error instanceof HttpError && error.status === 409)) throw error; }
      }
    }
    return NextResponse.json({ received: true });
  } catch (error) { return fail(error, 'payment.webhook'); }
}
