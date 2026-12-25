import { NextResponse } from 'next/server';
import { Country, State, City } from 'country-state-city';
import { requireAdmin } from '@/lib/auth';
import { fail, HttpError, readJson, textField } from '@/lib/http';
import { imagePath } from '@/lib/products';
import StoreProfile from '@/models/StoreProfile';
export async function GET() {
  try {
    await requireAdmin();
    const data = await StoreProfile.findById('store').lean();
    return NextResponse.json({ isOk: true, data: data || { _id: 'store', companyName: 'Fashion Studio' } }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) { return fail(error, 'profile.get'); }
}
export async function PUT(request: Request) {
  try {
    await requireAdmin(request);
    const body = await readJson(request);
    const data: Record<string, string> = {};
    for (const field of ['companyName','email','mobileNumber','countryId','stateId','cityId','address','pincode']) data[field] = textField(body[field], field, field === 'address' ? 300 : 254);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) throw new HttpError(400, 'Enter a valid store email.');
    if (!/^\d{10}$/.test(data.mobileNumber) || !/^[1-9]\d{5}$/.test(data.pincode)) throw new HttpError(400, 'Check the store phone and PIN code.');
    const [countryCode, stateCode] = data.stateId.split(':');
    const city = data.cityId.split(':').slice(2).join(':');
    if (!Country.getCountryByCode(data.countryId) || countryCode !== data.countryId || !State.getStateByCodeAndCountry(stateCode, countryCode) || !City.getCitiesOfState(countryCode,stateCode).some(item => item.name === city)) throw new HttpError(400, 'Select a valid country, state and city.');
    for (const field of ['gstNumber','website']) {
      const value = body[field] || '';
      if (typeof value !== 'string' || value.length > 254) throw new HttpError(400, 'Invalid store details.');
      data[field] = value.trim();
    }
    if (data.website) {
      try { if (!['http:','https:'].includes(new URL(data.website).protocol)) throw new Error(); }
      catch { throw new HttpError(400, 'Website must be a complete http or https URL.'); }
    }
    for (const field of ['logo','favicon','loginBanner']) data[field] = body[field] ? imagePath(body[field]) : '';
    const saved = await StoreProfile.findOneAndUpdate({ _id: 'store' }, { $set: data }, { returnDocument: 'after', upsert: true, runValidators: true });
    return NextResponse.json({ isOk: true, data: saved });
  } catch (error) { return fail(error, 'profile.update'); }
}
