import mongoose from 'mongoose';
import { createWriteStream } from 'node:fs';
import { mkdir, rename, rm } from 'node:fs/promises';
import { createGzip } from 'node:zlib';
import { pipeline } from 'node:stream/promises';
import path from 'node:path';
const collections = ['users', 'products', 'orders', 'storeprofiles', 'counters', 'productImages.files', 'productImages.chunks'];
const directory = path.resolve(process.env.BACKUP_DIRECTORY || './backups');
let session, temporary;
try {
  if (!process.env.MONGODB_URI) throw new Error('Missing database configuration');
  await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 5000 });
  await mkdir(directory, { recursive: true, mode: 0o700 });
  const file = path.join(directory, `fashion-${new Date().toISOString().replace(/[:.]/g, '-')}.jsonl.gz`);
  temporary = file + '.part';
  session = await mongoose.startSession();
  session.startTransaction({ readConcern: { level: 'snapshot' } });
  const EJSON = mongoose.mongo.BSON.EJSON;
  let count = 0;
  async function* snapshot() {
    yield JSON.stringify({ format: 'fashion-snapshot', version: 1, createdAt: new Date().toISOString(), collections }) + '\n';
    for (const name of collections) {
      for await (const document of mongoose.connection.collection(name).find({}, { session })) {
        yield EJSON.stringify({ collection: name, document }, { relaxed: false }) + '\n'; count++;
      }
    }
  }
  await pipeline(snapshot(), createGzip(), createWriteStream(temporary, { flags: 'wx', mode: 0o600 }));
  await session.commitTransaction();
  await rename(temporary, file); temporary = undefined;
  console.log(`Backup completed: ${file} (${count} records)`);
} catch (error) {
  if (session?.inTransaction()) await session.abortTransaction();
  if (temporary) await rm(temporary, { force: true });
  console.error('Backup failed:', error.name); process.exitCode = 1;
} finally { if (session) await session.endSession(); await mongoose.disconnect(); }
