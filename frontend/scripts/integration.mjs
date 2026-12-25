import assert from 'node:assert/strict';
import { randomUUID, randomBytes } from 'node:crypto';
import mongoose from 'mongoose';
const base = process.env.APP_URL || 'http://127.0.0.1:3000';
const tag = 'qa-' + randomUUID();
const adminEmail = tag + '-admin@example.invalid';
const customerEmail = tag + '-customer@example.invalid';
const password = randomBytes(24).toString('hex');
const ids = [];
let customerCookie = '', adminCookie = '';
let passed = 0;
async function request(path, { cookie, status = 200, body, method = body ? 'POST' : 'GET', ...options } = {}) {
  const response = await fetch(new URL(path, base), {
    method, ...options, headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), ...(cookie ? { Cookie: cookie } : {}), ...options.headers },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  const payload = await response.json().catch(() => ({}));
  assert.equal(response.status, status, `${method} ${path}: ${payload.message || 'Unexpected response'}`);
  return { payload, cookie: response.headers.get('set-cookie')?.split(';')[0], headers: response.headers };
}
function pass(name) { passed++; console.log('PASS', name); }
function input(productId, quantity = 1, key = randomUUID()) {
  return { checkoutKey: key, paymentMethod: 'cod', customer: { firstName: 'QA', lastName: tag, email: customerEmail, phone: '9876543210' }, shippingAddress: { address: 'QA test address', city: 'Vadodara', state: 'Gujarat', pinCode: '390001' }, items: [{ productId, size: 'M', color: 'Standard', quantity, price: 0.01, name: 'Tampered' }], deliverySpeed: 'standard', expectedTotal: quantity * 105 + 150, grandTotal: 0.01, paymentStatus: 'PAID', status: 'DELIVERED' };
}
async function product(stockCount, suffix) {
  const { payload } = await request('/api/products', { cookie: adminCookie, status: 201, body: { name: tag + ' ' + suffix, category: 'Jackets', image: '/images/product1.png', price: 100, originalPrice: 120, description: 'Disposable integration fixture', sizes: ['M'], colors: [], inStock: true, stockCount } });
  ids.push(payload.data.id); return payload.data;
}
try {
  if (!process.env.MONGODB_URI) throw new Error('Database configuration is required');
  await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 5000 });
  const db = mongoose.connection;
  await db.collection('users').insertOne({ name: 'Temporary QA Admin', email: adminEmail, password, role: 'ADMIN', createdAt: new Date(), updatedAt: new Date() });
  await request('/api/health');
  await request('/api/orders', { status: 401 });
  await request('/api/customers', { status: 401 });
  await request('/api/products', { body: {}, status: 401 });
  await request('/api/upload', { method: 'POST', status: 401 });
  await request('/api/seed', { status: 405 });
  pass('private routes reject unauthenticated access');

  const register = await request('/api/auth/register', { status: 201, body: { name: 'Temporary QA Customer', email: customerEmail, password, role: 'ADMIN' } });
  customerCookie = register.cookie;
  assert.equal(register.payload.user.role, 'CUSTOMER');
  const storedCustomer = await db.collection('users').findOne({ email: customerEmail });
  assert.ok(storedCustomer.password.startsWith('scrypt:'));
  await request('/api/products', { cookie: customerCookie, body: {}, status: 403 });
  await request('/api/customers', { cookie: customerCookie, status: 403 });
  await request('/api/auth/login', { body: { email: customerEmail, password, admin: true }, status: 401 });
  pass('registration cannot grant admin access and passwords are hashed');

  await request('/api/auth/login', { body: { email: adminEmail, password: 'wrong-password' }, status: 401 });
  const login = await request('/api/auth/login', { body: { email: adminEmail, password, admin: true } });
  adminCookie = login.cookie;
  assert.match(login.headers.get('set-cookie'), /HttpOnly/i);
  assert.match(login.headers.get('set-cookie'), /SameSite=lax/i);
  assert.ok((await db.collection('users').findOne({ email: adminEmail })).password.startsWith('scrypt:'));
  const session = await request('/api/auth/session', { cookie: adminCookie });
  assert.equal(session.payload.user.role, 'ADMIN');
  await request('/api/products', { cookie: adminCookie, headers: { Origin: 'https://untrusted.example' }, body: {}, status: 403 });
  pass('server sessions verify credentials, upgrade legacy passwords and reject foreign origins');

  const pixels = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aD1kAAAAASUVORK5CYII=', 'base64');
  const form = new FormData(); form.append('file', new Blob([pixels], { type: 'image/png' }), 'qa-pixel.png');
  const uploadResponse = await fetch(new URL('/api/upload', base), { method: 'POST', headers: { Cookie: adminCookie }, body: form });
  assert.equal(uploadResponse.status, 201);
  const uploaded = await uploadResponse.json();
  const image = await db.collection('productImages.files').findOne({ filename: uploaded.url.split('/').pop() });
  assert.ok(image, 'Uploaded image must persist in MongoDB GridFS');
  const imageResponse = await fetch(new URL(uploaded.url, base));
  assert.equal(imageResponse.status, 200); assert.equal(imageResponse.headers.get('content-type'), 'image/png');
  assert.deepEqual(Buffer.from(await imageResponse.arrayBuffer()), pixels);
  assert.equal((await fetch(new URL(uploaded.url, base), { headers: { 'If-None-Match': imageResponse.headers.get('etag') } })).status, 304);
  assert.equal((await fetch(new URL('/uploads/not-an-image', base))).status, 404);
  pass('GridFS uploads persist and download with correct bytes and caching');

  await request('/api/products', { cookie: adminCookie, body: { name: 'Invalid', price: -1 }, status: 400 });
  await request('/api/admin/store-profile', { status: 401 });
  if (!(await db.collection('storeprofiles').findOne({ _id: 'store' }))) {
    const profile = { companyName: tag, email: customerEmail, mobileNumber: '9876543210', gstNumber: 'QA only', countryId: 'IN', stateId: 'IN:GJ', cityId: 'IN:GJ:Vadodara', address: 'Disposable QA address', pincode: '390001', website: 'https://example.invalid', logo: '', favicon: '', loginBanner: '' };
    await request('/api/admin/store-profile', { cookie: adminCookie, method: 'PUT', body: profile });
    assert.equal((await db.collection('storeprofiles').findOne({ _id: 'store' })).companyName, tag);
    const publicProfile = await request('/api/store-profile');
    assert.equal(publicProfile.payload.data.email, customerEmail);
    assert.ok(!('gstNumber' in publicProfile.payload.data));
    pass('store profile saves to MongoDB and publishes only contact fields');
  }
  const first = await product(10, 'editable');
  const second = await product(3, 'race');
  const third = await product(2, 'duplicate');
  await request('/api/products/' + first.id, { cookie: adminCookie, method: 'PUT', body: { price: 110, description: 'Updated fixture' } });
  const persisted = await db.collection('products').findOne({ id: first.id });
  assert.equal(persisted.price, 110); assert.equal(persisted.description, 'Updated fixture');
  await request('/api/products/' + first.id, { cookie: adminCookie, method: 'PUT', body: { price: 100 } });
  await request('/api/products/' + first.id, { cookie: customerCookie, method: 'PUT', body: { price: 1 }, status: 403 });
  await request('/api/products/' + first.id, { cookie: adminCookie, method: 'PUT', body: { price: -1 }, status: 400 });
  await request('/api/products/' + first.id, { cookie: adminCookie, method: 'PUT', body: { id: -500, role: 'ADMIN' } });
  assert.equal((await db.collection('products').findOne({ id: first.id })).id, first.id);
  pass('product edits persist, validate prices and ignore protected fields');

  const page1 = await request('/api/products?q=' + tag + '&limit=1&page=1');
  const page2 = await request('/api/products?q=' + tag + '&limit=1&page=2');
  assert.equal(page1.payload.meta.total, 3); assert.equal(page1.payload.data.length, 1);
  assert.notEqual(page1.payload.data[0].id, page2.payload.data[0].id);
  assert.equal((await request('/api/products?limit=10000')).payload.meta.limit, 100);
  await request('/api/products?q=%5B');
  pass('server-side search and bounded pagination work');

  const body = input(first.id, 2);
  await request('/api/orders', { body: { ...body, expectedTotal: 1 }, status: 409 });
  const created = await request('/api/orders', { body, status: 201 });
  assert.equal(created.payload.data.grandTotal, 360);
  assert.equal(created.payload.data.paymentStatus, 'PENDING');
  assert.equal(created.payload.data.status, 'CONFIRMED');
  const retry = await request('/api/orders', { body });
  assert.equal(retry.payload.data.orderId, created.payload.data.orderId);
  assert.equal(await db.collection('orders').countDocuments({ orderId: created.payload.data.orderId }), 1);
  assert.equal((await db.collection('products').findOne({ id: first.id })).stockCount, 8);
  await request('/api/orders', { body: { ...body, deliverySpeed: 'express' }, status: 409 });
  await request('/api/orders', { body: { ...input(first.id), paymentMethod: 'stripe' }, status: 400 });
  await request('/api/orders', { body: { ...input(first.id), items: [{ productId: first.id, quantity: -1, size: 'M', color: 'Standard' }] }, status: 400 });
  pass('checkout ignores client prices/payment state and retries create one order');

  const duplicate = input(third.id, 1);
  const dupeResults = await Promise.all([fetch(new URL('/api/orders',base),{ method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(duplicate)}),fetch(new URL('/api/orders',base),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(duplicate)})]);
  const dupePayload = await Promise.all(dupeResults.map(response => response.json()));
  assert.ok(dupeResults.every(response => response.ok), 'Concurrent duplicate retries should both succeed');
  assert.equal(dupePayload[0].data.orderId, dupePayload[1].data.orderId);
  assert.equal((await db.collection('products').findOne({ id: third.id })).stockCount, 1);
  pass('concurrent duplicate requests reserve stock once');

  const raceBodies = [input(second.id, 2), input(second.id, 2)];
  const raceResults = await Promise.all(raceBodies.map(body => fetch(new URL('/api/orders', base), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })));
  assert.deepEqual(raceResults.map(response => response.status).sort(), [201, 409]);
  assert.equal((await db.collection('products').findOne({ id: second.id })).stockCount, 1);
  pass('concurrent checkouts cannot oversell tracked stock');

  const orderId = created.payload.data.orderId;
  await request('/api/orders/' + orderId, { method: 'PATCH', status: 401, body: { status: 'SHIPPED', expectedStatus: 'CONFIRMED' } });
  await request('/api/orders/' + orderId, { cookie: adminCookie, method: 'PATCH', status: 400, body: { status: 'DELIVERED', expectedStatus: 'CONFIRMED' } });
  await request('/api/orders/' + orderId, { cookie: adminCookie, method: 'PATCH', body: { status: 'SHIPPED', expectedStatus: 'CONFIRMED' } });
  await request('/api/orders/' + orderId, { cookie: adminCookie, method: 'PATCH', status: 409, body: { status: 'CANCELLED', expectedStatus: 'CONFIRMED' } });
  await request('/api/orders/' + orderId, { cookie: adminCookie, method: 'PATCH', body: { status: 'DELIVERED', expectedStatus: 'SHIPPED' } });
  const savedOrder = await db.collection('orders').findOne({ orderId });
  assert.equal(savedOrder.status, 'DELIVERED'); assert.equal(savedOrder.statusHistory.length, 3);
  assert.equal(savedOrder.statusHistory[1].actorName, 'Temporary QA Admin');
  const cancellation = await request('/api/orders', { body: input(first.id, 1), status: 201 });
  await request('/api/orders/' + cancellation.payload.data.orderId, { cookie: adminCookie, method: 'PATCH', body: { status: 'CANCELLED', expectedStatus: 'CONFIRMED' } });
  assert.equal((await db.collection('products').findOne({ id: first.id })).stockCount, 8);
  pass('status transitions, actor history and cancellation persist correctly');

  await request('/api/stripe/verify-session', { body: { sessionId: 'cs_test_sim_fake', orderId }, status: 400 });
  const readOrders = await request('/api/orders?limit=1', { cookie: adminCookie });
  assert.ok(readOrders.payload.data.length <= 1);
  assert.ok(!('checkoutKeyHash' in readOrders.payload.data[0]));
  await request('/api/auth/logout', { cookie: adminCookie, method: 'POST' });
  await request('/api/auth/session', { cookie: adminCookie, status: 401 });
  pass('simulated payments are rejected and logout revokes the server session');
  console.log(`${passed} integration groups passed.`);
} catch (error) {
  console.error('Integration verification failed:', error instanceof assert.AssertionError ? error.message : error.name);
  process.exitCode = 1;
} finally {
  if (mongoose.connection.readyState === 1) {
    const db = mongoose.connection;
    const users = await db.collection('users').find({ email: { $in: [adminEmail, customerEmail] } }).toArray();
    const bucket = new mongoose.mongo.GridFSBucket(db.db, { bucketName: 'productImages' });
    const images = await bucket.find({ 'metadata.uploadedBy': { $in: users.map(user => String(user._id)) } }).toArray();
    for (const image of images) await bucket.delete(image._id);
    await db.collection('sessions').deleteMany({ userId: { $in: users.map(user => user._id) } });
    await db.collection('orders').deleteMany({ 'customer.email': customerEmail });
    await db.collection('products').deleteMany({ id: { $in: ids }, name: { $regex: '^' + tag } });
    await db.collection('users').deleteMany({ email: { $in: [adminEmail, customerEmail] } });
    await db.collection('storeprofiles').deleteOne({ _id: 'store', companyName: tag });
    console.log('Removed disposable test records.');
  }
  await mongoose.disconnect();
}
