import mongoose from 'mongoose';
import { scrypt, randomBytes } from 'node:crypto';
import { promisify } from 'node:util';
import { createInterface } from 'node:readline/promises';
import { Writable } from 'node:stream';
const derive = promisify(scrypt);
let muted = false;
const output = new Writable({ write(chunk, encoding, done) { if (!muted) process.stdout.write(chunk, encoding); done(); } });
const prompt = createInterface({ input: process.stdin, output, terminal: !!process.stdin.isTTY });
try {
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI must be configured.');
  const email = (process.env.ADMIN_EMAIL || await prompt.question('Admin email: ')).trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Enter a valid admin email.');
  let password = process.env.ADMIN_PASSWORD;
  if (!password) {
    if (!process.stdin.isTTY) throw new Error('Use an interactive terminal or set ADMIN_PASSWORD securely.');
    process.stdout.write('Admin password (12+ characters; hidden): '); muted = true;
    password = await prompt.question(''); muted = false; process.stdout.write('\n');
  }
  if (password.length < 12 || password.length > 256) throw new Error('Use a password with 12 to 256 characters.');
  await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 5000 });
  const users = mongoose.connection.collection('users');
  if (await users.findOne({ email })) throw new Error('This account already exists. No permissions or passwords were changed.');
  const salt = randomBytes(16).toString('hex');
  const hash = await derive(password, salt, 64);
  await users.insertOne({ name: process.env.ADMIN_NAME || 'Store administrator', email, password: `scrypt:${salt}:${hash.toString('hex')}`, role: 'ADMIN', createdAt: new Date(), updatedAt: new Date() });
  console.log('Administrator created. Sign in through the admin panel.');
} catch (error) {
  console.error(error.name === 'MongooseServerSelectionError' ? 'Database unavailable.' : error.message); process.exitCode = 1;
} finally { prompt.close(); await mongoose.disconnect(); }
