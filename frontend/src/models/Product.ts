import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IProduct extends Document {
  id: number;
  name: string;
  image: string;
  price: number;
  originalPrice?: number;
  category: string;
  rating: number;
  reviewsCount: number;
  description: string;
  features: string[];
  sizes: string[];
  colors: { name: string; class: string; image?: string }[];
  inStock: boolean;
  stockCount?: number | null;
  isNewItem?: boolean;
  isBestSeller?: boolean;
  gallery?: string[];
  createdAt: Date;
  updatedAt: Date;
}

const ProductSchema = new Schema<IProduct>(
  {
    id: { type: Number, required: true, unique: true },
    name: { type: String, required: true },
    image: { type: String, required: true },
    price: { type: Number, required: true },
    originalPrice: { type: Number },
    category: { type: String, required: true },
    rating: { type: Number, default: 4.8 },
    reviewsCount: { type: Number, default: 0 },
    description: { type: String, required: true },
    features: [{ type: String }],
    sizes: [{ type: String }],
    colors: [
      {
        name: { type: String },
        class: { type: String },
        image: { type: String },
      },
    ],
    inStock: { type: Boolean, default: true },
    stockCount: { type: Number, default: null, min: 0, validate: { validator: (value: number | null) => value === null || Number.isSafeInteger(value), message: "Stock must be a whole number." } },
    isNewItem: { type: Boolean, default: false },
    isBestSeller: { type: Boolean, default: false },
    gallery: [{ type: String }],
  },
  { timestamps: true }
);

ProductSchema.index({ category: 1, id: 1 });
ProductSchema.index({ inStock: 1, id: 1 });

export const Product: Model<IProduct> =
  mongoose.models.Product || mongoose.model<IProduct>('Product', ProductSchema);

export default Product;

