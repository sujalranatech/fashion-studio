import { NextResponse } from 'next/server';
import { currentUser, publicUser } from '@/lib/auth';
import { fail } from '@/lib/http';
export async function GET() {
  try {
    const user = await currentUser();
    return NextResponse.json({ isOk: !!user, user: user ? publicUser(user) : null }, { status: user ? 200 : 401, headers: { 'Cache-Control': 'no-store' } });
  } catch (error) { return fail(error, 'auth.session'); }
}
