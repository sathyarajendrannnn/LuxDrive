require('dotenv').config();
const fetch = global.fetch || require('node-fetch');
const crypto = require('crypto');

const API_BASE = `http://127.0.0.1:${process.env.PORT || 5002}`;

async function run() {
  try {
    console.log('Logging in as admin...');
    const loginRes = await fetch(`${API_BASE}/api/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD }) });
    const loginJson = await loginRes.json().catch(() => ({}));
    if (!loginRes.ok) {
      console.error('Login failed', loginRes.status, loginJson);
      process.exit(2);
    }
    const token = loginJson.token;
    console.log('Logged in, token length:', token && token.length);

    console.log('Fetching cars...');
    const carsRes = await fetch(`${API_BASE}/api/cars`);
    const cars = await carsRes.json();
    if (!carsRes.ok || !Array.isArray(cars) || cars.length === 0) {
      console.error('No cars available', carsRes.status);
      process.exit(3);
    }
    const car = cars[0];
    console.log('Using car:', car.id, car.name, 'price', car.price);

    console.log('Creating order and pending booking...');
    const start = new Date().toISOString();
    const end = new Date(Date.now() + 86400000).toISOString();
    const orderRes = await fetch(`${API_BASE}/api/payments/create-order`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify({ carId: car.id, startDate: start, endDate: end }) });
    const orderJson = await orderRes.json().catch(() => ({}));
    console.log('create-order status', orderRes.status, orderJson);
    if (!orderRes.ok) {
      console.error('Order creation failed');
      process.exit(4);
    }

    const bookingId = orderJson.bookingId;
    const orderId = orderJson.orderId;
    console.log('BookingId:', bookingId, 'OrderId:', orderId);

    // Simulate payment success: create a payment id and HMAC signature
    const paymentId = `pay_sim_${Date.now()}`;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    const rpOrderId = orderId || `sim_order_for_${bookingId}`;
    const signature = crypto.createHmac('sha256', keySecret).update(`${rpOrderId}|${paymentId}`).digest('hex');

    console.log('Verifying payment via /api/payments/verify...');
    const verifyRes = await fetch(`${API_BASE}/api/payments/verify`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify({ razorpay_order_id: rpOrderId, razorpay_payment_id: paymentId, razorpay_signature: signature, bookingId }) });
    const verifyJson = await verifyRes.json().catch(() => ({}));
    console.log('verify status', verifyRes.status, verifyJson);

    console.log('Fetching bookings to confirm status...');
    const bookingsRes = await fetch(`${API_BASE}/api/bookings`, { headers: { Authorization: `Bearer ${token}` } });
    const bookings = await bookingsRes.json();
    console.log('Bookings count:', bookings.length);
    const bk = bookings.find(b => b.id === bookingId || b.razorpayOrderId === rpOrderId);
    console.log('Found booking:', bk ? { id: bk.id, status: bk.status, razorpayOrderId: bk.razorpayOrderId } : null);

    // Now simulate webhook event
    console.log('Sending test webhook event (payment.captured)...');
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
    const payload = JSON.stringify({ event: 'payment.captured', payload: { payment: { entity: { order_id: rpOrderId, id: paymentId } } } });
    const webhookSig = crypto.createHmac('sha256', webhookSecret).update(payload).digest('hex');

    const webhookRes = await fetch(`${API_BASE}/api/payments/webhook`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-razorpay-signature': webhookSig }, body: payload });
    const webhookJson = await webhookRes.json().catch(() => ({}));
    console.log('webhook status', webhookRes.status, webhookJson);

    console.log('Fetching bookings after webhook...');
    const bookingsRes2 = await fetch(`${API_BASE}/api/bookings`, { headers: { Authorization: `Bearer ${token}` } });
    const bookings2 = await bookingsRes2.json();
    const bk2 = bookings2.find(b => b.id === bookingId || b.razorpayOrderId === rpOrderId);
    console.log('Booking after webhook:', bk2 ? { id: bk2.id, status: bk2.status, razorpayOrderId: bk2.razorpayOrderId } : null);

    console.log('Simulation complete.');
    process.exit(0);
  } catch (err) {
    console.error('Simulation error', err);
    process.exit(5);
  }
}

run();
