import mongoose from 'mongoose';
import { promisify } from 'node:util';
import { scrypt, randomBytes } from 'node:crypto';
const derive = promisify(scrypt);
try {
  if (!process.env.MONGODB_URI) throw new Error('Missing database configuration');
  await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 5000 });
  const users = mongoose.connection.collection('users');
  let count = 0;
  for await (const user of users.find({ password: { $type: 'string', $not: /^scrypt:/ } })) {
    const salt = randomBytes(16).toString('hex');
    const hash = await derive(user.password, salt, 64);
    const result = await users.updateOne({ _id: user._id, password: user.password }, { $set: { password: `scrypt:${salt}:${hash.toString('hex')}` } });
    count += result.modifiedCount;
  }
  console.log(`Hashed passwords for ${count} existing accounts. Passwords were not changed.`);
} catch (error) { console.error('Password migration failed:', error.name); process.exitCode = 1; }
finally { await mongoose.disconnect(); }
