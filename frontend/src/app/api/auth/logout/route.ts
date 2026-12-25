import { NextResponse } from 'next/server';
import { removeSession } from '@/lib/auth';
import { checkOrigin, fail } from '@/lib/http';
export async function POST(request: Request) {
  try { checkOrigin(request); return await removeSession(NextResponse.json({ isOk: true })); }
  catch (error) { return fail(error, 'auth.logout'); }
}
