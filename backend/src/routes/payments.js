const express = require('express');
const Razorpay = require('razorpay');
const prisma = require('../prismaClient');
const auth = require('../middleware/auth');
const router = express.Router();

const crypto = require('crypto');

const razor = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// Create an order and a pending booking
router.post('/create-order', auth, async (req, res) => {
  try {
    const { carId, startDate, endDate } = req.body;
    if (!carId || !startDate || !endDate) return res.status(400).json({ error: 'Missing fields' });

    // fetch car
    let car;
    try {
      car = await prisma.car.findUnique({ where: { id: carId } });
    } catch (err) {
      if (err && err.code === 'P2031') {
        const { MongoClient, ObjectId } = require('mongodb');
        require('dotenv').config();
        const uri = process.env.MONGODB_URI;
        const client = new MongoClient(uri);
        await client.connect();
        const dbName = new URL(uri).pathname.replace(/^\//, '') || 'luxdrive';
        const db = client.db(dbName);
        car = await db.collection('Car').findOne({ _id: new ObjectId(carId) });
        if (car) { car.id = car._id.toString(); delete car._id; }
        await client.close();
      } else {
        throw err;
      }
    }

    if (!car) return res.status(404).json({ error: 'Car not found' });
    const start = new Date(startDate);
    const end = new Date(endDate);
    if (end <= start) return res.status(400).json({ error: 'Invalid date range' });

    const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
    const total = (car.price || 0) * days; // rupees
    const amountPaise = Math.round(total * 100);

    // try to create razorpay order; if it fails, continue to create booking (order can be attached later)
    let order = null;
    try {
      order = await razor.orders.create({ amount: amountPaise, currency: 'INR', receipt: `booking_${Date.now()}` });
    } catch (rpErr) {
      console.warn('Razorpay order creation failed, continuing with pending booking', rpErr);
      order = null;
    }

    // create a pending booking referencing this order (if available)
    try {
      const bookingData = { userId: req.user.id, carId, startDate: start, endDate: end, total, status: 'pending', createdAt: new Date() };
      if (order) bookingData.razorpayOrderId = order.id;

      const booking = await prisma.booking.create({ data: bookingData });

      return res.json({ orderId: order ? order.id : null, keyId: process.env.RAZORPAY_KEY_ID, amount: order ? order.amount : amountPaise, bookingId: booking.id, warning: order ? undefined : 'Razorpay order creation failed; booking created pending without order.' });
    } catch (innerErr) {
      // Fall back to native Mongo to create booking when Prisma needs a replica set
      if (innerErr && innerErr.code === 'P2031') {
        const { MongoClient, ObjectId } = require('mongodb');
        require('dotenv').config();
        const uri = process.env.MONGODB_URI;
        const client = new MongoClient(uri);
        await client.connect();
        const dbName = new URL(uri).pathname.replace(/^\//, '') || 'luxdrive';
        const db = client.db(dbName);

        const insertPayload = { userId: new ObjectId(req.user.id), carId: new ObjectId(carId), startDate: start, endDate: end, total, status: 'pending', createdAt: new Date() };
        if (order) insertPayload.razorpayOrderId = order.id;

        const insertRes = await db.collection('Booking').insertOne(insertPayload);
        const booking = await db.collection('Booking').findOne({ _id: insertRes.insertedId });
        booking.id = booking._id.toString(); delete booking._id; booking.userId = booking.userId.toString(); booking.carId = booking.carId.toString();
        await client.close();

        return res.json({ orderId: order ? order.id : null, keyId: process.env.RAZORPAY_KEY_ID, amount: order ? order.amount : amountPaise, bookingId: booking.id, warning: order ? undefined : 'Razorpay order creation failed; booking created pending without order.' });
      }
      throw innerErr;
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create order' });
  }
});

// Verify payment and mark booking confirmed
router.post('/verify', auth, async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, bookingId } = req.body;
    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature || !bookingId) return res.status(400).json({ error: 'Missing fields' });

    const hmac = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET).update(`${razorpay_order_id}|${razorpay_payment_id}`).digest('hex');
    if (hmac !== razorpay_signature) return res.status(400).json({ error: 'Invalid signature' });

    // update booking status to confirmed
    try {
      const booking = await prisma.booking.update({ where: { id: bookingId }, data: { status: 'confirmed' } });
      return res.json({ ok: true, booking });
    } catch (innerErr) {
      if (innerErr && innerErr.code === 'P2031') {
        const { MongoClient, ObjectId } = require('mongodb');
        require('dotenv').config();
        const uri = process.env.MONGODB_URI;
        const client = new MongoClient(uri);
        await client.connect();
        const dbName = new URL(uri).pathname.replace(/^\//, '') || 'luxdrive';
        const db = client.db(dbName);
        await db.collection('Booking').updateOne({ _id: new ObjectId(bookingId) }, { $set: { status: 'confirmed', razorpayPaymentId: razorpay_payment_id, razorpayOrderId: razorpay_order_id } });
        const booking = await db.collection('Booking').findOne({ _id: new ObjectId(bookingId) });
        booking.id = booking._id.toString(); delete booking._id; booking.userId = booking.userId.toString(); booking.carId = booking.carId.toString();
        await client.close();
        return res.json({ ok: true, booking });
      }
      throw innerErr;
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Verification failed' });
  }
});

// Webhook endpoint (optional) - set RAZORPAY_WEBHOOK_SECRET in .env to enable verification
router.post('/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  try {
    // Support both raw Buffer body (when using raw) and parsed JSON (if body was parsed earlier)
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
    let raw = req.body;
    let payloadObj;

    if (Buffer.isBuffer(raw)) {
      payloadObj = JSON.parse(raw.toString('utf8'));
    } else if (typeof raw === 'string') {
      payloadObj = JSON.parse(raw);
      raw = Buffer.from(raw, 'utf8');
    } else {
      payloadObj = raw; // object
      raw = Buffer.from(JSON.stringify(raw), 'utf8');
    }

    const sig = req.headers['x-razorpay-signature'];

    if (secret) {
      const expected = crypto.createHmac('sha256', secret).update(raw).digest('hex');
      if (sig !== expected) return res.status(400).json({ error: 'Invalid signature' });
    }

    // handle event types (e.g., payment.captured)
    const event = payloadObj;
    if (event.event === 'payment.captured') {
      const payment = event.payload.payment.entity;
      // find booking by razorpayOrderId
      try {
        await prisma.booking.updateMany({ where: { razorpayOrderId: payment.order_id }, data: { status: 'confirmed' } });
      } catch (e) {
        // ignore P2031 here; in a webhook we could fall back to native mongo if needed
      }
    }

    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Webhook processing failed' });
  }
});

module.exports = router;
