import type Stripe from 'stripe';
import { HttpError } from './http';
import { completeStripePayment } from './checkout';
import Order from '@/models/Order';
export async function settlePayment(session: Stripe.Checkout.Session) {
  const order = await Order.findOne({ stripeSessionId: session.id });
  if (!order || session.client_reference_id !== order.orderId || session.currency !== 'inr' || session.amount_total !== Math.round(order.grandTotal * 100)) throw new HttpError(409, 'Payment details do not match this order.');
  if (session.payment_status !== 'paid') throw new HttpError(409, 'Payment is still pending. Your bag has been kept.');
  const intent = typeof session.payment_intent === 'string' ? session.payment_intent : session.payment_intent?.id;
  if (!intent) throw new HttpError(409, 'Payment confirmation is incomplete.');
  if (order.status === 'CANCELLED') {
    await Order.updateOne({ _id: order._id }, { $set: { paymentStatus: 'PAID', stripePaymentIntentId: intent } });
    console.error(JSON.stringify({ level: 'error', operation: 'payment.refund_required', orderId: order.orderId }));
    throw new HttpError(409, 'This order was cancelled. Contact the store about your payment.');
  }
  return completeStripePayment(session.id, intent);
}
