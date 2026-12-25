import { NextResponse } from 'next/server';
import { checkoutInput, quote } from '@/lib/checkout';
import { isCardCheckoutConfigured } from '@/lib/stripe';
import { fail, readJson } from '@/lib/http';
export async function POST(request: Request) {
  try { return NextResponse.json({ isOk: true, data: { ...await quote(checkoutInput(await readJson(request))), cardPaymentsAvailable: isCardCheckoutConfigured() } }); }
  catch (error) { return fail(error, 'checkout.quote'); }
}
