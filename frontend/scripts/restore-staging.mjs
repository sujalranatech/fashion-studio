import mongoose from 'mongoose';
import { createReadStream } from 'node:fs';
import { createGunzip } from 'node:zlib';
import { createInterface } from 'node:readline';
const allowed = ['users', 'products', 'orders', 'storeprofiles', 'counters', 'productImages.files', 'productImages.chunks'];
try {
  const destination = process.env.RESTORE_DATABASE || '';
  if (!/^[a-zA-Z0-9]+_restore(?:_[a-zA-Z0-9_]+)?$/.test(destination)) throw new Error('Choose an isolated database named STORE_restore or STORE_restore_TEST.');
  if (!process.env.BACKUP_FILE || !process.env.MONGODB_URI) throw new Error('Configure BACKUP_FILE and MONGODB_URI.');
  await mongoose.connect(process.env.RESTORE_MONGODB_URI || process.env.MONGODB_URI, { dbName: destination, serverSelectionTimeoutMS: 5000 });
  for (const name of allowed) if (await mongoose.connection.collection(name).findOne({})) throw new Error('Destination is not empty. Nothing will be overwritten.');
  const lines = createInterface({ input: createReadStream(process.env.BACKUP_FILE).pipe(createGunzip()), crlfDelay: Infinity });
  let header = false, count = 0;
  for await (const line of lines) {
    if (!header) {
      const meta = JSON.parse(line);
      if (meta.format !== 'fashion-snapshot' || meta.version !== 1) throw new Error('Unsupported backup format.');
      header = true; continue;
    }
    const record = mongoose.mongo.BSON.EJSON.parse(line, { relaxed: false });
    if (!allowed.includes(record.collection) || !record.document || !record.document._id) throw new Error('Invalid backup record.');
    await mongoose.connection.collection(record.collection).insertOne(record.document); count++;
  }
  if (!header) throw new Error('Backup is empty.');
  console.log(`Restored ${count} records into isolated database ${destination}. Recreate indexes and verify it before use.`);
} catch (error) { console.error('Staging restore failed:', ['MongooseServerSelectionError','MongoServerError'].includes(error.name) ? error.name : error.message); process.exitCode = 1; }
finally { await mongoose.disconnect(); }
