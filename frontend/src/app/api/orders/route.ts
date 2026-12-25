import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { createCheckout, confirmation } from '@/lib/checkout';
import { fail, HttpError, pagination, readJson, searchRegex } from '@/lib/http';
import Order from '@/models/Order';
export const dynamic = 'force-dynamic';
export async function GET(request: Request) {
  try {
    await requireAdmin();
    const { params, page, limit, skip } = pagination(request);
    const query: Record<string, unknown> = {};
    if (params.get('q')) query.$or = ['orderId','customer.firstName','customer.lastName','customer.email','customer.phone','shippingAddress.city'].map(field => ({ [field]: searchRegex(params.get('q')) }));
    if (params.get('status') && params.get('status') !== 'All') query.status = params.get('status');
    const [data, total, stats] = await Promise.all([
      Order.find(query).select('-checkoutKeyHash -checkoutFingerprint').sort({ createdAt: -1, _id: -1 }).skip(skip).limit(limit).lean(),
      Order.countDocuments(query),
      Order.aggregate([{ $group: { _id: null, total: { $sum: 1 }, paid: { $sum: { $cond: [{ $and: [{ $eq: ['$paymentStatus', 'PAID'] }, { $ne: ['$status', 'CANCELLED'] }] }, 1, 0] } }, revenue: { $sum: { $cond: [{ $and: [{ $eq: ['$paymentStatus', 'PAID'] }, { $ne: ['$status', 'CANCELLED'] }] }, '$grandTotal', 0] } } } }]),
    ]);
    return NextResponse.json({ isOk: true, data, meta: { page, limit, total, pages: Math.ceil(total / limit), summary: stats[0] || { total: 0, paid: 0, revenue: 0 } } }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) { return fail(error, 'orders.list'); }
}
export async function POST(request: Request) {
  try {
    const body = await readJson(request);
    if (body.paymentMethod !== 'cod') throw new HttpError(400, 'Use secure card checkout for online payments.');
    const result = await createCheckout(body, 'cod');
    return NextResponse.json({ isOk: true, data: confirmation(result.order), reused: result.reused }, { status: result.reused ? 200 : 201 });
  } catch (error) { return fail(error, 'orders.create'); }
}
