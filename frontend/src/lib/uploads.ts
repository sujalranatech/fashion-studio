import mongoose from 'mongoose';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { connectToDatabase } from './mongodb';

export const IMAGE_BUCKET = 'productImages';
export const MAX_IMAGE_BYTES = 4 * 1024 * 1024;

export async function imageBucket() {
  const connection = await connectToDatabase();
  return new mongoose.mongo.GridFSBucket(connection.connection.db!, { bucketName: IMAGE_BUCKET });
}

export async function saveImage(filename: string, bytes: Buffer, contentType: string, uploadedBy: string) {
  const bucket = await imageBucket();
  const stream = bucket.openUploadStream(filename, { metadata: { contentType, uploadedBy } });
  try { await pipeline(Readable.from([bytes]), stream); }
  catch (error) { await stream.abort().catch(() => {}); throw error; }
  return stream.id;
}
