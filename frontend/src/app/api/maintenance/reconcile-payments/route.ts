import { NextResponse } from 'next/server';
import { createHash, timingSafeEqual } from 'node:crypto';
import { requireAdmin } from '@/lib/auth';
import { connectToDatabase } from '@/lib/mongodb';
import { getStripeInstance } from '@/lib/stripe';
import { cancelOrder } from '@/lib/checkout';
import { settlePayment } from '@/lib/payments';
import { fail } from '@/lib/http';
import Order from '@/models/Order';
export async function POST(request: Request) {
  try {
    const expected = process.env.CRON_SECRET;
    const supplied = request.headers.get('authorization')?.replace(/^Bearer /, '') || '';
    const digest = (value: string) => createHash('sha256').update(value).digest();
    const isJob = expected && supplied && timingSafeEqual(digest(expected), digest(supplied));
    if (!isJob) await requireAdmin(request);
    await connectToDatabase();
    const stripe = getStripeInstance();
    const pending = await Order.find({ paymentMethod: { $regex: '^Stripe' }, status: 'PENDING', paymentStatus: { $ne: 'PAID' }, createdAt: { $lt: new Date(Date.now() - 30 * 60_000) } }).sort({ createdAt: 1 }).limit(100);
    let cancelled = 0, confirmed = 0, deferred = 0;
    for (const order of pending) {
      if (!stripe) { deferred++; continue; }
      if (!order.stripeSessionId) {
        // Do not release stock after an ambiguous provider error until any possible session has expired.
        if (order.createdAt.getTime() < Date.now() - 25 * 60 * 60_000) {
          await cancelOrder(order.orderId, 'Payment reconciliation', undefined, 'PENDING'); cancelled++;
        } else deferred++;
        continue;
      }
      const session = await stripe.checkout.sessions.retrieve(order.stripeSessionId);
      if (session.payment_status === 'paid') { await settlePayment(session); confirmed++; }
      else if (session.status === 'open') {
        await stripe.checkout.sessions.expire(session.id);
        await cancelOrder(order.orderId, 'Payment session expired', undefined, 'PENDING'); cancelled++;
      } else if (session.status === 'expired') { await cancelOrder(order.orderId, 'Payment session expired', undefined, 'PENDING'); cancelled++; }
      else deferred++;
    }
    return NextResponse.json({ isOk: true, data: { cancelled, confirmed, deferred } });
  } catch (error) { return fail(error, 'payment.reconcile'); }
}
