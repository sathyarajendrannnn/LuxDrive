const express = require('express');
const prisma = require('../prismaClient');
const auth = require('../middleware/auth');
const router = express.Router();

// Create booking (authenticated)
router.post('/', auth, async (req, res) => {
  const { carId, startDate, endDate } = req.body;
  if (!carId || !startDate || !endDate) return res.status(400).json({ error: 'Missing fields' });

  // find car
  const car = await prisma.car.findUnique({ where: { id: carId } });
  if (!car) return res.status(404).json({ error: 'Car not found' });

  const start = new Date(startDate);
  const end = new Date(endDate);
  if (end <= start) return res.status(400).json({ error: 'Invalid date range' });

  const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
  const total = (car.price || 0) * days;

  try {
    const booking = await prisma.booking.create({
      data: {
        userId: req.user.id,
        carId,
        startDate: start,
        endDate: end,
        total: total,
      },
    });
    return res.json(booking);
  } catch (innerErr) {
    // Fall back to native MongoDB driver when Prisma requires a replica set (P2031)
    if (innerErr && innerErr.code === 'P2031') {
      const { MongoClient, ObjectId } = require('mongodb');
      require('dotenv').config();
      const uri = process.env.MONGODB_URI;
      const client = new MongoClient(uri);
      await client.connect();
      const dbName = new URL(uri).pathname.replace(/^\//, '') || 'luxdrive';
      const db = client.db(dbName);

      const insertRes = await db.collection('Booking').insertOne({
        userId: new ObjectId(req.user.id),
        carId: new ObjectId(carId),
        startDate: start,
        endDate: end,
        total,
        status: 'confirmed',
        createdAt: new Date(),
      });

      let booking = await db.collection('Booking').findOne({ _id: insertRes.insertedId });
      const carDoc = await db.collection('Car').findOne({ _id: new ObjectId(carId) });
      booking.car = carDoc ? { ...carDoc, id: carDoc._id.toString(), _id: undefined } : null;
      booking.id = booking._id.toString(); delete booking._id; booking.userId = booking.userId.toString(); booking.carId = booking.carId.toString();
      await client.close();
      return res.json(booking);
    }
    throw innerErr;
  }
});

// Get bookings for current user
router.get('/', auth, async (req, res) => {
  try {
    const bookings = await prisma.booking.findMany({ where: { userId: req.user.id }, include: { car: true } });
    return res.json(bookings);
  } catch (innerErr) {
    if (innerErr && innerErr.code === 'P2031') {
      const { MongoClient, ObjectId } = require('mongodb');
      require('dotenv').config();
      const uri = process.env.MONGODB_URI;
      const client = new MongoClient(uri);
      await client.connect();
      const dbName = new URL(uri).pathname.replace(/^\//, '') || 'luxdrive';
      const db = client.db(dbName);
      const cursor = db.collection('Booking').find({ userId: new ObjectId(req.user.id) });
      const results = await cursor.toArray();
      const enriched = await Promise.all(results.map(async (b) => {
        const carDoc = await db.collection('Car').findOne({ _id: new ObjectId(b.carId) });
        return {
          ...b,
          id: b._id.toString(),
          userId: b.userId.toString(),
          carId: b.carId.toString(),
          car: carDoc ? { ...carDoc, id: carDoc._id.toString(), _id: undefined } : null,
          _id: undefined,
        };
      }));
      await client.close();
      return res.json(enriched);
    }
    throw innerErr;
  }
});

// Get a single booking
router.get('/:id', auth, async (req, res) => {
  const id = req.params.id;
  try {
    const booking = await prisma.booking.findUnique({ where: { id }, include: { car: true } });
    if (!booking) return res.status(404).json({ error: 'Booking not found' });
    if (booking.userId !== req.user.id) return res.status(403).json({ error: 'Forbidden' });
    return res.json(booking);
  } catch (innerErr) {
    if (innerErr && innerErr.code === 'P2031') {
      const { MongoClient, ObjectId } = require('mongodb');
      require('dotenv').config();
      const uri = process.env.MONGODB_URI;
      const client = new MongoClient(uri);
      await client.connect();
      const dbName = new URL(uri).pathname.replace(/^\//, '') || 'luxdrive';
      const db = client.db(dbName);
      const booking = await db.collection('Booking').findOne({ _id: new ObjectId(id) });
      if (!booking) { await client.close(); return res.status(404).json({ error: 'Booking not found' }); }
      if (booking.userId.toString() !== req.user.id) { await client.close(); return res.status(403).json({ error: 'Forbidden' }); }
      const carDoc = await db.collection('Car').findOne({ _id: new ObjectId(booking.carId) });
      booking.car = carDoc ? { ...carDoc, id: carDoc._id.toString(), _id: undefined } : null;
      booking.id = booking._id.toString(); booking.userId = booking.userId.toString(); booking.carId = booking.carId.toString();
      delete booking._id;
      await client.close();
      return res.json(booking);
    }
    throw innerErr;
  }
});

// Cancel booking
router.delete('/:id', auth, async (req, res) => {
  const id = req.params.id;
  try {
    const booking = await prisma.booking.findUnique({ where: { id } });
    if (!booking) return res.status(404).json({ error: 'Booking not found' });
    if (booking.userId !== req.user.id) return res.status(403).json({ error: 'Forbidden' });

    await prisma.booking.delete({ where: { id } });
    return res.json({ success: true });
  } catch (innerErr) {
    if (innerErr && innerErr.code === 'P2031') {
      const { MongoClient, ObjectId } = require('mongodb');
      require('dotenv').config();
      const uri = process.env.MONGODB_URI;
      const client = new MongoClient(uri);
      await client.connect();
      const dbName = new URL(uri).pathname.replace(/^\//, '') || 'luxdrive';
      const db = client.db(dbName);
      const booking = await db.collection('Booking').findOne({ _id: new ObjectId(id) });
      if (!booking) { await client.close(); return res.status(404).json({ error: 'Booking not found' }); }
      if (booking.userId.toString() !== req.user.id) { await client.close(); return res.status(403).json({ error: 'Forbidden' }); }
      await db.collection('Booking').deleteOne({ _id: new ObjectId(id) });
      await client.close();
      return res.json({ success: true });
    }
    throw innerErr;
  }
});

module.exports = router;