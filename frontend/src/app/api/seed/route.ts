import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { fail, HttpError } from '@/lib/http';
import Product from '@/models/Product';
import { allProducts } from '@/app/constants/dummyProducts';
export async function POST(request: Request) {
  try {
    await requireAdmin(request);
    if (process.env.ALLOW_DEMO_SEED !== 'true') throw new HttpError(403, 'Demo catalog seeding is disabled.');
    if (await Product.exists({})) throw new HttpError(409, 'The catalog already contains products.');
    await Product.insertMany(allProducts.map(product => ({ ...product, isNewItem: product.isNew, stockCount: 20 })));
    return NextResponse.json({ isOk: true });
  } catch (error) { return fail(error, 'catalog.seed'); }
}
