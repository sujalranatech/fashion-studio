import { createHash, randomUUID } from 'node:crypto';
import mongoose, { ClientSession } from 'mongoose';
import { connectToDatabase } from './mongodb';
import { HttpError, textField } from './http';
import { calculateTotals } from './pricing';
import Product from '@/models/Product';
import Order from '@/models/Order';

export const allowedTransitions: Record<string, string[]> = {
  PENDING: ['CONFIRMED', 'CANCELLED'],
  CONFIRMED: ['SHIPPED', 'CANCELLED'],
  SHIPPED: ['DELIVERED'],
  DELIVERED: [],
  CANCELLED: [],
};
const hash = (value: string) => createHash('sha256').update(value).digest('hex');
export function checkoutInput(body: Record<string, unknown>) {
  const customer = body.customer as Record<string, unknown> | undefined;
  const address = body.shippingAddress as Record<string, unknown> | undefined;
  if (!customer || !address) throw new HttpError(400, 'Enter customer and shipping details.');
  const normalized = {
    customer: {
      firstName: textField(customer.firstName, 'First name', 70),
      lastName: textField(customer.lastName, 'Last name', 70),
      email: textField(customer.email, 'Email', 254).toLowerCase(),
      phone: textField(customer.phone, 'Phone', 30),
    },
    shippingAddress: {
      address: textField(address.address, 'Address', 300),
      city: textField(address.city, 'City', 100),
      state: textField(address.state, 'State', 100),
      pinCode: textField(address.pinCode, 'PIN code', 6),
    },
    deliverySpeed: body.deliverySpeed === 'express' ? 'express' : 'standard',
    items: [] as { productId: number; quantity: number; size: string; color: string }[],
  };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized.customer.email)) throw new HttpError(400, 'Enter a valid email.');
  if (!/^[1-9]\d{5}$/.test(normalized.shippingAddress.pinCode)) throw new HttpError(400, 'Enter a valid six-digit Indian PIN code.');
  if (!/^[+\d\s()-]{10,25}$/.test(normalized.customer.phone) || normalized.customer.phone.replace(/\D/g,'').length < 10) throw new HttpError(400, 'Enter a valid phone number.');
  if (!Array.isArray(body.items) || !body.items.length || body.items.length > 50) throw new HttpError(400, 'Your bag must contain 1 to 50 items.');
  for (const item of body.items) {
    if (!item || !Number.isSafeInteger(item.productId) || !Number.isSafeInteger(item.quantity) || item.quantity < 1 || item.quantity > 99) throw new HttpError(400, 'Item quantities must be whole numbers from 1 to 99.');
    const size = textField(item.size, 'Size', 30);
    const color = textField(item.color, 'Color', 60);
    const existing = normalized.items.find(row => row.productId === item.productId && row.size === size && row.color === color);
    if (existing) existing.quantity += item.quantity;
    else normalized.items.push({ productId: item.productId, quantity: item.quantity, size, color });
    if (existing && existing.quantity > 99) throw new HttpError(400, 'Maximum quantity is 99 per item.');
  }
  return normalized;
}
export async function quote(input: ReturnType<typeof checkoutInput>, session?: ClientSession) {
  await connectToDatabase();
  const products = await Product.find({ id: { $in: input.items.map(item => item.productId) } }).session(session || null);
  const counts = new Map<number, number>();
  const items = input.items.map(item => {
    const product = products.find(product => product.id === item.productId);
    if (!product || !product.inStock) throw new HttpError(409, 'One of your items is no longer available. Please update your bag.');
    if (!product.sizes.includes(item.size)) throw new HttpError(400, `Select an available size for ${product.name}.`);
    if (product.colors?.length && !product.colors.some(color => color.name === item.color)) throw new HttpError(400, `Select an available color for ${product.name}.`);
    counts.set(product.id, (counts.get(product.id) || 0) + item.quantity);
    if (product.stockCount != null && counts.get(product.id)! > product.stockCount) throw new HttpError(409, `Only ${product.stockCount} units of ${product.name} remain.`);
    if (!Number.isFinite(product.price) || product.price <= 0) throw new HttpError(409, 'An item has an invalid price. Please contact the store.');
    return { ...item, name: product.name, image: product.image, price: product.price, stockReserved: product.stockCount != null };
  });
  const taxRate = Number(process.env.STORE_TAX_RATE ?? '0.05');
  if (!Number.isFinite(taxRate) || taxRate < 0 || taxRate > 1) throw new Error('Invalid tax configuration');
  const totals = calculateTotals(items.reduce((sum, item) => sum + Math.round(item.price * 100) * item.quantity, 0) / 100, input.deliverySpeed, taxRate);
  return { ...totals, taxRate, items };
}
export async function createCheckout(body: Record<string, unknown>, method: 'cod' | 'stripe') {
  const input = checkoutInput(body);
  const key = textField(body.checkoutKey, 'Checkout key', 100);
  if (!/^[a-zA-Z0-9_-]{20,100}$/.test(key)) throw new HttpError(400, 'Refresh checkout and try again.');
  const checkoutKeyHash = hash(key);
  const fingerprint = hash(JSON.stringify({ input, method }));
  await connectToDatabase();
  const existing = await Order.findOne({ checkoutKeyHash });
  if (existing) {
    if (existing.checkoutFingerprint !== fingerprint) throw new HttpError(409, 'This checkout has changed. Start a new checkout to continue.');
    return { order: existing, reused: true };
  }
  const session = await mongoose.startSession();
  let order;
  try {
    await session.withTransaction(async () => {
      const existing = await Order.findOne({ checkoutKeyHash }).session(session);
      if (existing) {
        if (existing.checkoutFingerprint !== fingerprint) throw new HttpError(409, 'This checkout has changed.');
        order = existing; return;
      }
      const priced = await quote(input, session);
      if (typeof body.expectedTotal !== 'number' || !Number.isFinite(body.expectedTotal) || Math.round(body.expectedTotal * 100) !== Math.round(priced.grandTotal * 100)) throw new HttpError(409, 'Prices changed. Review your checkout total before placing the order.');
      const counts = new Map<number, number>();
      for (const item of input.items) counts.set(item.productId, (counts.get(item.productId) || 0) + item.quantity);
      for (const [id, quantity] of counts) {
        const product = await Product.findOne({ id }).session(session);
        if (!product?.inStock) throw new HttpError(409, 'An item is no longer in stock.');
        if (product.stockCount != null) {
          const result = await Product.updateOne({ id, inStock: true, stockCount: { $gte: quantity } }, { $inc: { stockCount: -quantity } }, { session });
          if (!result.modifiedCount) throw new HttpError(409, 'Stock changed. Please review your bag.');
          await Product.updateOne({ id, stockCount: 0 }, { $set: { inStock: false } }, { session });
        }
      }
      const status = method === 'cod' ? 'CONFIRMED' : 'PENDING';
      [order] = await Order.create([{
        ...input, ...priced, orderId: `FSH-${randomUUID().toUpperCase()}`,
        checkoutKeyHash, checkoutFingerprint: fingerprint,
        paymentMethod: method === 'cod' ? 'Cash on Delivery' : 'Stripe (Credit / Debit Card)',
        paymentStatus: 'PENDING', status,
        statusHistory: [{ from: null, to: status, actorName: 'Customer checkout', at: new Date() }],
      }], { session });
    });
  } catch (error: unknown) {
    if ((error as { code?: number }).code === 11000) {
      const duplicate = await Order.findOne({ checkoutKeyHash });
      if (duplicate?.checkoutFingerprint === fingerprint) return { order: duplicate, reused: true };
    }
    throw error;
  } finally { await session.endSession(); }
  if (!order) throw new Error('Order transaction did not complete');
  return { order, reused: false };
}
export function confirmation(order: { orderId: string; grandTotal: number; paymentStatus?: string; status: string; deliverySpeed: string; paymentMethod: string; createdAt: Date; stripePaymentIntentId?: string }) {
  return { orderId: order.orderId, grandTotal: order.grandTotal, paymentStatus: order.paymentStatus, status: order.status, deliverySpeed: order.deliverySpeed, paymentMethod: order.paymentMethod, createdAt: order.createdAt, paymentId: order.stripePaymentIntentId };
}
export async function cancelOrder(orderId: string, actorName: string, actorId?: string, expectedStatus?: string) {
  const session = await mongoose.startSession();
  try {
    return await session.withTransaction(async () => {
      const order = await Order.findOne({ orderId }).session(session);
      if (!order) throw new HttpError(404, 'Order not found.');
      if (expectedStatus && order.status !== expectedStatus) throw new HttpError(409, 'This order changed. Refresh before updating.');
      if (order.status === 'CANCELLED') return order;
      if (!allowedTransitions[order.status]?.includes('CANCELLED')) throw new HttpError(409, 'This order can no longer be cancelled.');
      const from = order.status;
      for (const item of order.items) {
        if (!item.stockReserved) continue;
        const product = await Product.findOne({ id: item.productId }).session(session);
        if (product?.stockCount != null) {
          await Product.updateOne({ _id: product._id }, { $inc: { stockCount: item.quantity }, ...(product.stockCount === 0 ? { $set: { inStock: true } } : {}) }, { session });
        }
      }
      order.status = 'CANCELLED';
      order.statusHistory.push({ from, to: 'CANCELLED', actorName, actorId, at: new Date() });
      await order.save({ session });
      return order;
    });
  } finally { await session.endSession(); }
}
export async function completeStripePayment(sessionId: string, paymentId: string) {
  // Conditional update makes webhook deliveries and redirect retries idempotent.
  await Order.updateOne({ stripeSessionId: sessionId, status: 'PENDING', paymentStatus: { $ne: 'PAID' } }, {
    $set: { status: 'CONFIRMED', paymentStatus: 'PAID', stripePaymentIntentId: paymentId },
    $push: { statusHistory: { from: 'PENDING', to: 'CONFIRMED', actorName: 'Stripe verified payment', at: new Date() } },
  });
  return Order.findOne({ stripeSessionId: sessionId });
}
