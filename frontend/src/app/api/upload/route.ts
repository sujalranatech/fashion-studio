import { NextResponse } from 'next/server';
import { randomUUID } from 'node:crypto';
import { requireAdmin } from '@/lib/auth';
import { fail, HttpError } from '@/lib/http';
import { MAX_IMAGE_BYTES, saveImage } from '@/lib/uploads';

export const runtime = 'nodejs';
export async function POST(request: Request) {
  try {
    const user = await requireAdmin(request);
    if (Number(request.headers.get('content-length')) > MAX_IMAGE_BYTES + 20000) throw new HttpError(413, 'Images must be 4 MB or smaller.');
    const form = await request.formData();
    const file = form.get('file');
    if (!(file instanceof File) || !file.size) throw new HttpError(400, 'Choose an image.');
    if (file.size > MAX_IMAGE_BYTES) throw new HttpError(413, 'Images must be 4 MB or smaller.');
    const bytes = Buffer.from(await file.arrayBuffer());
    const ext = bytes.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10])) ? 'png' :
      bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255 ? 'jpg' :
      bytes.toString('ascii',0,4) === 'RIFF' && bytes.toString('ascii',8,12) === 'WEBP' ? 'webp' : null;
    if (!ext) throw new HttpError(400, 'Use a PNG, JPEG, or WebP image.');
    const filename = `prod_${randomUUID()}.${ext}`;
    const type = ext === 'png' ? 'image/png' : ext === 'jpg' ? 'image/jpeg' : 'image/webp';
    await saveImage(filename, bytes, type, String(user._id));
    return NextResponse.json({ isOk: true, url: `/uploads/${filename}` }, { status: 201 });
  } catch (error) { return fail(error, 'images.upload'); }
}
