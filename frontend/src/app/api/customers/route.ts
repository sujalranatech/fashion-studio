import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { fail, pagination, searchRegex } from '@/lib/http';
import User from '@/models/User';
export async function GET(request: Request) {
  try {
    await requireAdmin();
    const { params, page, limit, skip } = pagination(request);
    const query: Record<string, unknown> = { role: 'CUSTOMER' };
    if (params.get('q')) query.$or = [{ name: searchRegex(params.get('q')) }, { email: searchRegex(params.get('q')) }];
    const [data, total, all] = await Promise.all([User.find(query).select('name email role createdAt').sort({ createdAt: -1, _id: -1 }).skip(skip).limit(limit).lean(), User.countDocuments(query), User.countDocuments({ role: 'CUSTOMER' })]);
    return NextResponse.json({ isOk: true, data, meta: { page, limit, total, pages: Math.ceil(total / limit), summary: { total: all } } }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) { return fail(error, 'customers.list'); }
}
