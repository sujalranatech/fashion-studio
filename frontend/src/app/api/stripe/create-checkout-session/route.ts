import { NextResponse } from 'next/server';
import { getStripeInstance, isCardCheckoutConfigured } from '@/lib/stripe';
import { createCheckout } from '@/lib/checkout';
import { fail, HttpError, readJson } from '@/lib/http';
import Order from '@/models/Order';
export const dynamic = 'force-dynamic';
export async function POST(request: Request) {
  let createdOrderId: string | undefined;
  try {
    const body = await readJson(request);
    const stripe = getStripeInstance();
    if (!stripe || !isCardCheckoutConfigured()) throw new HttpError(503, 'Card payments are currently unavailable. Please choose Cash on Delivery.');
    const { order } = await createCheckout(body, 'stripe');
    if (order.status === 'CANCELLED') throw new HttpError(409, 'This payment attempt expired. Start a new checkout.');
    if (order.paymentStatus === 'PAID') throw new HttpError(409, 'This order has already been paid.');
    createdOrderId = order.orderId;
    if (order.stripeSessionId) {
      const existing = await stripe.checkout.sessions.retrieve(order.stripeSessionId);
      if (existing.status !== 'open') throw new HttpError(409, 'This payment attempt is no longer open. Start a new checkout.');
      return NextResponse.json({ isOk: true, url: existing.url, sessionId: existing.id, orderId: order.orderId });
    }
    const origin = process.env.APP_URL || new URL(request.url).origin;
    const lineItems = order.items.map(item => ({
      price_data: { currency: 'inr', product_data: { name: item.name, description: `Size: ${item.size} | Color: ${item.color}` }, unit_amount: Math.round(item.price * 100) },
      quantity: item.quantity,
    }));
    for (const [label, amount] of [['Shipping', order.shippingFee], ['Estimated tax', order.taxes]] as const) {
      if (amount > 0) lineItems.push({ price_data: { currency: 'inr', product_data: { name: label, description: label }, unit_amount: Math.round(amount * 100) }, quantity: 1 });
    }
    const session = await stripe.checkout.sessions.create({
      line_items: lineItems, mode: 'payment', customer_email: order.customer.email,
      client_reference_id: order.orderId, metadata: { orderId: order.orderId },
      success_url: `${origin}/checkout?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/checkout?canceled=true`,
    }, { idempotencyKey: order.checkoutKeyHash });
    await Order.updateOne({ _id: order._id, status: 'PENDING' }, { $set: { stripeSessionId: session.id } });
    return NextResponse.json({ isOk: true, url: session.url, sessionId: session.id, orderId: order.orderId });
  } catch (error) {
    // Leave ambiguous provider/network failures reserved for reconciliation: a retry uses the same key.
    return fail(error, createdOrderId ? 'payment.session_retry_required' : 'payment.session');
  }
}
