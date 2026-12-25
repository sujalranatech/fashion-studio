import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { createSession, hashPassword, limitLogin, publicUser } from '@/lib/auth';
import { fail, HttpError, readJson, textField } from '@/lib/http';
import User from '@/models/User';
export async function POST(request: Request) {
  try {
    const body = await readJson(request);
    const name = textField(body.name, 'Name', 100);
    const email = textField(body.email, 'Email', 254).toLowerCase();
    const password = body.password;
    if (typeof password !== 'string' || !password.length || password.length > 256) throw new HttpError(400, 'Enter a valid password.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new HttpError(400, 'Enter a valid email address.');
    if (password.length < 12) throw new HttpError(400, 'Use a password with at least 12 characters.');
    await connectToDatabase();
    await limitLogin(email);
    if (await User.exists({ email })) throw new HttpError(409, 'An account with this email already exists.');
    const user = await User.create({ name, email, password: await hashPassword(password), role: 'CUSTOMER' });
    return await createSession(user._id, NextResponse.json({ isOk: true, user: publicUser(user) }, { status: 201 }));
  } catch (error) { return fail(error, 'auth.register'); }
}
