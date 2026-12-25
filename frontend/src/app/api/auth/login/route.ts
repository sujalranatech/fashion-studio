import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { createSession, hashPassword, limitLogin, publicUser, verifyPassword } from '@/lib/auth';
import { fail, HttpError, readJson, textField } from '@/lib/http';
import User from '@/models/User';
export async function POST(request: Request) {
  try {
    const body = await readJson(request);
    const email = textField(body.email, 'Email', 254).toLowerCase();
    const password = body.password;
    if (typeof password !== 'string' || !password.length || password.length > 256) throw new HttpError(400, 'Enter a valid password.');
    await connectToDatabase();
    await limitLogin(email);
    const user = await User.findOne({ email });
    const valid = await verifyPassword(password, user?.password);
    if (!user || !valid || (body.admin === true && user.role !== 'ADMIN')) throw new HttpError(401, 'Email or password is incorrect.');
    if (!user.password?.startsWith('scrypt:')) {
      user.password = await hashPassword(password);
      await user.save();
    }
    return await createSession(user._id, NextResponse.json({ isOk: true, user: publicUser(user) }));
  } catch (error) { return fail(error, 'auth.login'); }
}
