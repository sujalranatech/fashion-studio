import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IOrderItem {
  productId: number;
  stockReserved?: boolean;
  name: string;
  image: string;
  price: number;
  size: string;
  color: string;
  quantity: number;
}

export interface IOrder extends Document {
  orderId: string;
  checkoutKeyHash?: string;
  checkoutFingerprint?: string;
  statusHistory: { from?: string | null; to: string; actorName: string; actorId?: string; at: Date }[];
  customer: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
  };
  shippingAddress: {
    address: string;
    city: string;
    state: string;
    pinCode: string;
  };
  items: IOrderItem[];
  deliverySpeed: string;
  paymentMethod: string;
  subtotal: number;
  shippingFee: number;
  taxes: number;
  grandTotal: number;
  status: 'PENDING' | 'CONFIRMED' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';
  paymentStatus?: 'PENDING' | 'PAID' | 'FAILED';
  stripeSessionId?: string;
  stripePaymentIntentId?: string;
  createdAt: Date;
  updatedAt: Date;
}

const OrderSchema = new Schema<IOrder>(
  {
    orderId: { type: String, required: true, unique: true },
    checkoutKeyHash: { type: String, unique: true, sparse: true },
    checkoutFingerprint: String,
    statusHistory: [{ from: String, to: String, actorName: String, actorId: String, at: { type: Date, default: Date.now } }],
    customer: {
      firstName: { type: String, required: true },
      lastName: { type: String, required: true },
      email: { type: String, required: true },
      phone: { type: String, required: true },
    },
    shippingAddress: {
      address: { type: String, required: true },
      city: { type: String, required: true },
      state: { type: String, required: true },
      pinCode: { type: String, required: true },
    },
    items: [
      {
        productId: { type: Number, required: true },
        stockReserved: { type: Boolean, default: false },
        name: { type: String, required: true },
        image: { type: String, required: true },
        price: { type: Number, required: true },
        size: { type: String, required: true },
        color: { type: String, required: true },
        quantity: { type: Number, required: true, default: 1 },
      },
    ],
    deliverySpeed: { type: String, default: 'standard' },
    paymentMethod: { type: String, required: true },
    subtotal: { type: Number, required: true },
    shippingFee: { type: Number, default: 0 },
    taxes: { type: Number, default: 0 },
    grandTotal: { type: Number, required: true },
    status: {
      type: String,
      enum: ['PENDING', 'CONFIRMED', 'SHIPPED', 'DELIVERED', 'CANCELLED'],
      default: 'PENDING',
    },
    paymentStatus: {
      type: String,
      enum: ['PENDING', 'PAID', 'FAILED'],
      default: 'PENDING',
    },
    stripeSessionId: { type: String },
    stripePaymentIntentId: { type: String },
  },
  { timestamps: true }
);

OrderSchema.index({ createdAt: -1, _id: -1 });
OrderSchema.index({ status: 1, createdAt: -1 });
OrderSchema.index({ stripeSessionId: 1 });

export const Order: Model<IOrder> =
  mongoose.models.Order || mongoose.model<IOrder>('Order', OrderSchema);

export default Order;

