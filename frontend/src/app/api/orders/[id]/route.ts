import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { allowedTransitions, cancelOrder } from '@/lib/checkout';
import { fail, HttpError, readJson } from '@/lib/http';
import Order from '@/models/Order';
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireAdmin(request);
    const { status, expectedStatus } = await readJson(request);
    const { id } = await params;
    const order = await Order.findOne({ orderId: id });
    if (!order) throw new HttpError(404, 'Order not found.');
    if (order.status !== expectedStatus) throw new HttpError(409, 'This order changed. Refresh it before updating.');
    if (!allowedTransitions[order.status]?.includes(status)) throw new HttpError(400, 'This status change is not allowed.');
    if (status === 'CONFIRMED' && order.paymentMethod.startsWith('Stripe') && order.paymentStatus !== 'PAID') throw new HttpError(409, 'Payment must be verified before confirming this order.');
    if (status === 'CANCELLED') {
      const cancelled = await cancelOrder(id, user.name, String(user._id), expectedStatus);
      const data = cancelled?.toObject();
      if (data) { delete data.checkoutKeyHash; delete data.checkoutFingerprint; }
      return NextResponse.json({ isOk: true, data, message: order.paymentStatus === 'PAID' ? 'Order cancelled. Arrange the payment refund in Stripe.' : 'Order cancelled.' });
    }
    const updated = await Order.findOneAndUpdate({ orderId: id, status: expectedStatus }, {
      $set: { status }, $push: { statusHistory: { from: expectedStatus, to: status, actorName: user.name, actorId: String(user._id), at: new Date() } },
    }, { returnDocument: 'after', runValidators: true }).select('-checkoutKeyHash -checkoutFingerprint');
    if (!updated) throw new HttpError(409, 'This order changed. Refresh and try again.');
    return NextResponse.json({ isOk: true, data: updated });
  } catch (error) { return fail(error, 'orders.status'); }
}
