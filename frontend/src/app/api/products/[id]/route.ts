import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { requireAdmin } from '@/lib/auth';
import { checkOrigin, fail, HttpError, readJson } from '@/lib/http';
import { productQuery, validateProduct } from '@/lib/products';
import Product from '@/models/Product';
export const dynamic = 'force-dynamic';
type Context = { params: Promise<{ id: string }> };
export async function GET(request: Request, context: Context) {
  try {
    await connectToDatabase();
    const data = await Product.findOne(productQuery((await context.params).id)).lean();
    if (!data) throw new HttpError(404, 'Product not found.');
    return NextResponse.json({ isOk: true, data });
  } catch (error) { return fail(error, 'products.get'); }
}
export async function PUT(request: Request, context: Context) {
  try {
    await requireAdmin(request);
    const query = productQuery((await context.params).id);
    const body = validateProduct(await readJson(request), true);
    const existing = await Product.findOne(query);
    if (!existing) throw new HttpError(404, 'Product not found.');
    const price = body.price ?? existing.price;
    const original = body.originalPrice === undefined ? existing.originalPrice : body.originalPrice;
    if (original != null && Number(original) < Number(price)) throw new HttpError(400, 'Original price must be at least the selling price.');
    if (body.inStock === true && (body.stockCount === undefined ? existing.stockCount : body.stockCount) === 0) throw new HttpError(400, 'Add stock before marking this product available.');
    const data = await Product.findOneAndUpdate(query, { $set: body }, { returnDocument: 'after', runValidators: true });
    return NextResponse.json({ isOk: true, data });
  } catch (error) { return fail(error, 'products.update'); }
}
export async function DELETE(request: Request, context: Context) {
  try {
    checkOrigin(request); await requireAdmin(request);
    const deleted = await Product.findOneAndDelete(productQuery((await context.params).id));
    if (!deleted) throw new HttpError(404, 'Product not found.');
    return NextResponse.json({ isOk: true });
  } catch (error) { return fail(error, 'products.delete'); }
}
