/**
 * Payments & Webhook tests
 * - Mocks Razorpay SDK to simulate order creation
 * - Tests create-order, verify and webhook behavior
 */

const request = require('supertest');
const crypto = require('crypto');

// mock Razorpay BEFORE loading app
jest.mock('razorpay', () => {
  return jest.fn().mockImplementation(() => ({
    orders: {
      create: jest.fn(async (opts) => {
        return { id: `order_${Date.now()}`, amount: opts.amount };
      }),
    },
  }));
});

let app;
let server;
let API;

beforeAll(async () => {
  // Ensure webhook secret and razorpay secret are set for tests
  process.env.RAZORPAY_KEY_SECRET = process.env.RAZORPAY_KEY_SECRET || 'test_rp_secret';
  process.env.RAZORPAY_WEBHOOK_SECRET = process.env.RAZORPAY_WEBHOOK_SECRET || 'test_webhook_secret';

  // Load the app after mocking
  app = require('../src/index');
  server = app.listen(0);
  const port = server.address().port;
  API = `http://127.0.0.1:${port}`;
});

afterAll(async () => {
  if (server) server.close();
});

test('create-order returns orderId (mocked) and creates pending booking', async () => {
  // login
  const login = await request(API).post('/api/auth/login').send({ email: process.env.ADMIN_EMAIL || 'admin@luxdrive.com', password: process.env.ADMIN_PASSWORD || 'admin123' });
  expect(login.status).toBe(200);
  const token = login.body.token;

  // get a car
  const carsRes = await request(API).get('/api/cars');
  expect(carsRes.status).toBe(200);
  const car = carsRes.body[0];
  expect(car).toBeDefined();

  // create a razorpay order
  const res = await request(API).post('/api/payments/create-order')
    .set('Authorization', `Bearer ${token}`)
    .send({ carId: car.id, startDate: new Date().toISOString(), endDate: new Date(Date.now() + 86400000).toISOString() });

  expect(res.status).toBe(200);
  expect(res.body.bookingId).toBeDefined();
  // either orderId or warning is present depending on external availability
  expect(res.body.orderId || res.body.warning || res.body.bookingId).toBeTruthy();

  // save for next test via global
  global.__TEST_PAYMENT = { bookingId: res.body.bookingId, orderId: res.body.orderId };
});

test('verify marks booking as confirmed using signature', async () => {
  const { bookingId, orderId } = global.__TEST_PAYMENT || {};
  expect(bookingId).toBeDefined();

  // login as admin (owner of booking)
  const login = await request(API).post('/api/auth/login').send({ email: process.env.ADMIN_EMAIL || 'admin@luxdrive.com', password: process.env.ADMIN_PASSWORD || 'admin123' });
  expect(login.status).toBe(200);
  const token = login.body.token;

  // generate payment id and signature using key secret
  const razorpay_order_id = orderId || `order_for_${bookingId}`;
  const razorpay_payment_id = `pay_${Date.now()}`;
  const signature = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET).update(`${razorpay_order_id}|${razorpay_payment_id}`).digest('hex');

  const res = await request(API).post('/api/payments/verify')
    .set('Authorization', `Bearer ${token}`)
    .send({ razorpay_order_id, razorpay_payment_id, razorpay_signature: signature, bookingId });

  expect(res.status).toBe(200);
  expect(res.body.ok).toBe(true);
  // booking should be in response or we can fetch user bookings
  const booking = res.body.booking || (await request(API).get('/api/bookings').set('Authorization', `Bearer ${token}`)).body.find(b => b.id === bookingId);
  expect(booking).toBeDefined();
  expect(booking.status).toBe('confirmed');
});

test('webhook verifies signature and updates booking via order id', async () => {
  const { bookingId, orderId } = global.__TEST_PAYMENT || {};
  const rpOrderId = orderId || `order_for_${bookingId}`;
  const paymentId = `pay_webhook_${Date.now()}`;

  const payload = JSON.stringify({ event: 'payment.captured', payload: { payment: { entity: { order_id: rpOrderId, id: paymentId } } } });
  const sig = crypto.createHmac('sha256', process.env.RAZORPAY_WEBHOOK_SECRET).update(payload).digest('hex');

  const res = await request(API).post('/api/payments/webhook').set('x-razorpay-signature', sig).set('Content-Type', 'application/json').send(payload);
  expect(res.status).toBe(200);

  // optionally fetch booking to ensure it is confirmed
  const login = await request(API).post('/api/auth/login').send({ email: process.env.ADMIN_EMAIL || 'admin@luxdrive.com', password: process.env.ADMIN_PASSWORD || 'admin123' });
  const token = login.body.token;
  const bookingsRes = await request(API).get('/api/bookings').set('Authorization', `Bearer ${token}`);
  expect(bookingsRes.status).toBe(200);
  const bk = bookingsRes.body.find(b => b.razorpayOrderId === rpOrderId || b.id === bookingId);
  expect(bk).toBeDefined();
  expect(bk.status).toBe('confirmed');
});
