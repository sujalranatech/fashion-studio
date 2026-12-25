import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { fail } from '@/lib/http';
import StoreProfile from '@/models/StoreProfile';
export async function GET() {
  try {
    await connectToDatabase();
    const data = await StoreProfile.findById('store').select('companyName email mobileNumber address pincode website').lean();
    return NextResponse.json({ isOk: true, data: data || {} }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) { return fail(error, 'profile.public'); }
}
