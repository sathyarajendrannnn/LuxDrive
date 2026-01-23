const express = require('express');
const prisma = require('../prismaClient');
const auth = require('../middleware/auth');
const requireAdmin = require('../middleware/admin');
const router = express.Router();

// GET /api/cars
router.get('/', async (req, res) => {
  const cars = await prisma.car.findMany();
  res.json(cars);
});

// GET /api/cars/:id
router.get('/:id', async (req, res) => {
  const id = req.params.id;
  const car = await prisma.car.findUnique({ where: { id } });
  if (!car) return res.status(404).json({ error: 'Car not found' });
  res.json(car);
});

// POST /api/cars (admin)
router.post('/', auth, requireAdmin, async (req, res) => {
  try {
    const { name, brand, price, image, description, year, seating, fuelType, mileage, transmission, features, category, rating, horsepower } = req.body;
    if (!name || !brand || typeof price === 'undefined') return res.status(400).json({ error: 'name, brand and price are required' });

    const data = {
      name,
      brand,
      price: parseInt(price, 10),
      image: image || null,
      description: description || null,
      year: year || null,
      seating: seating || null,
      fuelType: fuelType || null,
      mileage: mileage || null,
      transmission: transmission || null,
      features: Array.isArray(features) ? features : (features ? [features] : []),
      category: category || null,
      rating: rating ? parseFloat(rating) : null,
      horsepower: horsepower || null,
    };

    try {
      const car = await prisma.car.create({ data });
      return res.status(201).json(car);
    } catch (innerErr) {
      // If Prisma complains about transactions on Mongo, fall back to native driver
      if (innerErr && innerErr.code === 'P2031') {
        const { MongoClient } = require('mongodb');
        require('dotenv').config();
        const uri = process.env.MONGODB_URI;
        const client = new MongoClient(uri);
        await client.connect();
        const dbName = new URL(uri).pathname.replace(/^\//, '') || 'luxdrive';
        const db = client.db(dbName);
        const insertRes = await db.collection('Car').insertOne({ ...data, createdAt: new Date() });
        const car = await db.collection('Car').findOne({ _id: insertRes.insertedId });
        await client.close();
        // normalize id
        car.id = car._id.toString();
        delete car._id;
        return res.status(201).json(car);
      }
      throw innerErr;
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create car' });
  }
});
// PATCH /api/cars/:id (admin)
router.patch('/:id', auth, requireAdmin, async (req, res) => {
  try {
    const id = req.params.id;
    const updateData = { ...req.body };
    if (updateData.price) updateData.price = parseInt(updateData.price, 10);
    if (updateData.rating) updateData.rating = parseFloat(updateData.rating);
    if (updateData.features && !Array.isArray(updateData.features)) updateData.features = [updateData.features];

    try {
      const updated = await prisma.car.update({ where: { id }, data: updateData });
      res.json(updated);
    } catch (innerErr) {
      if (innerErr && innerErr.code === 'P2031') {
        const { MongoClient, ObjectId } = require('mongodb');
        require('dotenv').config();
        const uri = process.env.MONGODB_URI;
        const client = new MongoClient(uri);
        await client.connect();
        const dbName = new URL(uri).pathname.replace(/^\//, '') || 'luxdrive';
        const db = client.db(dbName);
        await db.collection('Car').updateOne({ _id: new ObjectId(id) }, { $set: updateData });
        const car = await db.collection('Car').findOne({ _id: new ObjectId(id) });
        await client.close();
        car.id = car._id.toString(); delete car._id;
        return res.json(car);
      }
      throw innerErr;
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update car' });
  }
});

// DELETE /api/cars/:id (admin)
router.delete('/:id', auth, requireAdmin, async (req, res) => {
  try {
    const id = req.params.id;
    try {
      await prisma.car.delete({ where: { id } });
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
        await db.collection('Car').deleteOne({ _id: new ObjectId(id) });
        await client.close();
        return res.json({ success: true });
      }
      throw innerErr;
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete car' });
  }
});

module.exports = router;