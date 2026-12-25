import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { connectToDatabase } from './mongodb';
import { checkOrigin, HttpError } from './http';
import Session from '@/models/Session';
import User from '@/models/User';
import LoginAttempt from '@/models/LoginAttempt';

const derive = promisify(scrypt);
const COOKIE = 'fashion_session';
const maxAge = 60 * 60 * 8;
const digest = (value: string) => createHash('sha256').update(value).digest('hex');
export async function hashPassword(password: string) {
  const salt = randomBytes(16).toString('hex');
  const hash = await derive(password, salt, 64) as Buffer;
  return `scrypt:${salt}:${hash.toString('hex')}`;
}
export async function verifyPassword(password: string, saved?: string) {
  if (!saved) return false;
  if (!saved.startsWith('scrypt:')) {
    // Upgrade existing accounts after successful authentication.
    return timingSafeEqual(Buffer.from(digest(password)), Buffer.from(digest(saved)));
  }
  const [, salt, encoded] = saved.split(':');
  if (!salt || !/^[a-f0-9]{128}$/.test(encoded || '')) return false;
  const actual = await derive(password, salt, 64) as Buffer;
  return timingSafeEqual(actual, Buffer.from(encoded, 'hex'));
}
export function publicUser(user: { _id: unknown; name: string; email: string; role: string }) {
  return { id: String(user._id), name: user.name, email: user.email, role: user.role };
}
export async function createSession(userId: unknown, response: NextResponse) {
  const token = randomBytes(32).toString('hex');
  await Session.create({ tokenHash: digest(token), userId, expiresAt: new Date(Date.now() + maxAge * 1000) });
  response.cookies.set(COOKIE, token, { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge });
  response.headers.set('Cache-Control', 'no-store');
  return response;
}
export async function currentUser() {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token || !/^[a-f0-9]{64}$/.test(token)) return null;
  await connectToDatabase();
  const session = await Session.findOne({ tokenHash: digest(token), expiresAt: { $gt: new Date() } });
  if (!session) return null;
  return User.findById(session.userId).select('-password');
}
export async function requireAdmin(request?: Request) {
  if (request && !['GET', 'HEAD'].includes(request.method)) checkOrigin(request);
  const user = await currentUser();
  if (!user) throw new HttpError(401, 'Please sign in to continue.');
  if (user.role !== 'ADMIN') throw new HttpError(403, 'Administrator access is required.');
  return user;
}
export async function removeSession(response: NextResponse) {
  const token = (await cookies()).get(COOKIE)?.value;
  if (token) { await connectToDatabase(); await Session.deleteOne({ tokenHash: digest(token) }); }
  response.cookies.set(COOKIE, '', { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: 0 });
  return response;
}
export async function limitLogin(email: string) {
  const window = Math.floor(Date.now() / (15 * 60_000));
  const key = digest(`${window}:${email}`);
  const attempt = await LoginAttempt.findOneAndUpdate({ key }, { $inc: { count: 1 }, $setOnInsert: { expiresAt: new Date(Date.now() + 15 * 60_000) } }, { upsert: true, returnDocument: 'after' });
  if (attempt.count > 10) throw new HttpError(429, 'Too many attempts. Please try again in 15 minutes.');
}
