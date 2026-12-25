import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
export async function GET() {
  try {
    const connection = await connectToDatabase();
    await connection.connection.db!.admin().ping();
    return NextResponse.json({ status: 'ok' }, { headers: { 'Cache-Control': 'no-store' } });
  } catch { return NextResponse.json({ status: 'unavailable' }, { status: 503, headers: { 'Cache-Control': 'no-store' } }); }
}
