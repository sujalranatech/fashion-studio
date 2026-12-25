import { NextResponse } from 'next/server';
import { randomUUID } from 'node:crypto';
import { writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { requireAdmin } from '@/lib/auth';
import { fail, HttpError } from '@/lib/http';
export async function POST(request: Request) {
  try {
    await requireAdmin(request);
    if (Number(request.headers.get('content-length')) > 5 * 1024 * 1024 + 20000) throw new HttpError(413, 'Images must be 5 MB or smaller.');
    const form = await request.formData();
    const file = form.get('file');
    if (!(file instanceof File) || !file.size) throw new HttpError(400, 'Choose an image.');
    if (file.size > 5 * 1024 * 1024) throw new HttpError(413, 'Images must be 5 MB or smaller.');
    const bytes = Buffer.from(await file.arrayBuffer());
    const ext = bytes.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10])) ? 'png' :
      bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255 ? 'jpg' :
      bytes.toString('ascii',0,4) === 'RIFF' && bytes.toString('ascii',8,12) === 'WEBP' ? 'webp' : null;
    if (!ext) throw new HttpError(400, 'Use a PNG, JPEG, or WebP image.');
    const directory = path.join(process.cwd(), 'public', 'uploads');
    await mkdir(directory, { recursive: true });
    const filename = `prod_${randomUUID()}.${ext}`;
    await writeFile(path.join(directory, filename), bytes, { flag: 'wx' });
    return NextResponse.json({ isOk: true, url: `/uploads/${filename}` }, { status: 201 });
  } catch (error) { return fail(error, 'images.upload'); }
}
