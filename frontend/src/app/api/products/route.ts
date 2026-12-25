import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { requireAdmin } from '@/lib/auth';
import { fail, pagination, searchRegex, readJson, HttpError } from '@/lib/http';
import { validateProduct } from '@/lib/products';
import Product from '@/models/Product';
import Counter from '@/models/Counter';
export const dynamic = 'force-dynamic';
export async function GET(request: Request) {
  try {
    await connectToDatabase();
    const { params, page, limit, skip } = pagination(request);
    const query: Record<string, unknown> = {};
    if (params.get('q')) query.$or = [{ name: searchRegex(params.get('q')) }, { category: searchRegex(params.get('q')) }];
    if (params.get('category') && params.get('category') !== 'All') query.category = params.get('category')!.slice(0,100);
    if (params.get('stock') === 'InStock') query.inStock = true;
    if (params.get('stock') === 'OutOfStock') query.inStock = false;
    if (params.get('maxPrice')) query.price = { $lte: Math.max(0, Number(params.get('maxPrice')) || 0) };
    const sorts: Record<string, Record<string, 1 | -1>> = { 'price-asc': { price: 1, id: 1 }, 'price-desc': { price: -1, id: 1 }, rating: { rating: -1, id: 1 }, newest: { createdAt: -1, id: -1 } };
    const [data, total, stats, categories] = await Promise.all([
      Product.find(query).sort(sorts[params.get('sort') || ''] || { id: 1 }).skip(skip).limit(limit).lean(),
      Product.countDocuments(query),
      Product.aggregate([{ $group: { _id: null, total: { $sum: 1 }, inStock: { $sum: { $cond: ['$inStock', 1, 0] } }, outOfStock: { $sum: { $cond: ['$inStock', 0, 1] } }, lowStock: { $sum: { $cond: [{ $and: [{ $gt: ['$stockCount', 0] }, { $lte: ['$stockCount', 5] }] }, 1, 0] } } } }]),
      Product.distinct('category'),
    ]);
    return NextResponse.json({ isOk: true, data, meta: { page, limit, total, pages: Math.ceil(total / limit), summary: stats[0] || { total: 0, inStock: 0, outOfStock: 0, lowStock: 0 }, categories } }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) { return fail(error, 'products.list'); }
}
export async function POST(request: Request) {
  try {
    await requireAdmin(request);
    const body = validateProduct(await readJson(request));
    if (body.originalPrice != null && Number(body.originalPrice) < Number(body.price)) throw new HttpError(400, 'Original price must be at least the selling price.');
    const max = await Product.findOne().sort({ id: -1 }).select('id').lean();
    await Counter.updateOne({ _id: 'product' }, { $max: { value: max?.id || 0 } }, { upsert: true });
    const counter = await Counter.findOneAndUpdate({ _id: 'product' }, { $inc: { value: 1 } }, { returnDocument: 'after' });
    const data = await Product.create({ ...body, id: counter.value });
    return NextResponse.json({ isOk: true, data }, { status: 201 });
  } catch (error) { return fail(error, 'products.create'); }
}
