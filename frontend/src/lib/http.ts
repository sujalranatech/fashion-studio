import { randomUUID } from 'node:crypto';
import { NextResponse } from 'next/server';

export class HttpError extends Error {
  constructor(public status: number, message: string) { super(message); }
}
export function fail(error: unknown, operation: string) {
  const requestId = randomUUID();
  const status = error instanceof HttpError ? error.status : 503;
  if (status >= 500) console.error(JSON.stringify({ level: 'error', operation, requestId, type: error instanceof Error ? error.name : 'UnknownError' }));
  return NextResponse.json({ isOk: false, message: error instanceof HttpError ? error.message : 'The store service is temporarily unavailable. Please try again.', requestId }, { status, headers: { 'Cache-Control': 'no-store' } });
}
export function checkOrigin(request: Request) {
  const origin = request.headers.get('origin');
  const allowed = [new URL(request.url).origin, process.env.APP_URL, process.env.ADMIN_URL];
  if (process.env.NODE_ENV !== 'production') allowed.push('http://localhost:3000', 'http://localhost:3001', 'http://127.0.0.1:3000', 'http://127.0.0.1:3001');
  if (origin && !allowed.includes(origin)) throw new HttpError(403, 'This request origin is not allowed.');
  if (request.headers.get('sec-fetch-site') === 'cross-site') throw new HttpError(403, 'Cross-site requests are not allowed.');
}
export async function readJson(request: Request) {
  checkOrigin(request);
  if (!request.headers.get('content-type')?.includes('application/json')) throw new HttpError(415, 'Send a JSON request.');
  if (Number(request.headers.get('content-length')) > 100_000) throw new HttpError(413, 'Request is too large.');
  const text = await request.text();
  if (text.length > 100_000) throw new HttpError(413, 'Request is too large.');
  try {
    const value = JSON.parse(text);
    if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error();
    return value;
  } catch { throw new HttpError(400, 'Invalid JSON request.'); }
}
export function textField(value: unknown, name: string, max = 200) {
  if (typeof value !== 'string' || !value.trim() || value.trim().length > max) throw new HttpError(400, `${name} is required and must be at most ${max} characters.`);
  return value.trim();
}
export function pagination(request: Request) {
  const params = new URL(request.url).searchParams;
  const page = Math.floor(Math.max(1, Math.min(100000, Number(params.get('page')) || 1)));
  const limit = Math.floor(Math.max(1, Math.min(100, Number(params.get('limit')) || 24)));
  return { params, page, limit, skip: (page - 1) * limit };
}
export function searchRegex(value: string | null) {
  return { $regex: (value || '').trim().slice(0, 100).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
}
