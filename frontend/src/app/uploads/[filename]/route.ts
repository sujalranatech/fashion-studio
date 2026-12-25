import { Readable } from 'node:stream';
import { imageBucket } from '@/lib/uploads';
import { fail, HttpError } from '@/lib/http';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(request: Request, { params }: { params: Promise<{ filename: string }> }) {
  try {
    const { filename } = await params;
    if (!/^prod_[a-f0-9-]{36}\.(png|jpg|webp)$/.test(filename)) throw new HttpError(404, 'Image not found.');
    const bucket = await imageBucket();
    const [file] = await bucket.find({ filename }).limit(1).toArray();
    if (!file) throw new HttpError(404, 'Image not found.');
    const etag = `"${file._id.toHexString()}"`;
    const headers = {
      'Cache-Control': 'public, max-age=31536000, immutable',
      'ETag': etag,
      'X-Content-Type-Options': 'nosniff',
    };
    if (request.headers.get('if-none-match') === etag) return new Response(null, { status: 304, headers });
    const type = filename.endsWith('.png') ? 'image/png' : filename.endsWith('.jpg') ? 'image/jpeg' : 'image/webp';
    return new Response(Readable.toWeb(bucket.openDownloadStream(file._id)) as ReadableStream<Uint8Array>, {
      headers: { ...headers, 'Content-Type': type, 'Content-Length': String(file.length) },
    });
  } catch (error) { return fail(error, 'images.download'); }
}
