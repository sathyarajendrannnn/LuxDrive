const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../prismaClient');
const auth = require('../middleware/auth');
const router = express.Router();

// signup
router.post('/signup', async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) return res.status(400).json({ error: 'Missing fields' });

  // check existing user (try Prisma, fall back to native Mongo on P2031)
  try {
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) return res.status(400).json({ error: 'Email already in use' });
  } catch (checkErr) {
    if (checkErr && checkErr.code === 'P2031') {
      const { MongoClient } = require('mongodb');
      require('dotenv').config();
      const uri = process.env.MONGODB_URI;
      const client = new MongoClient(uri);
      await client.connect();
      const dbName = new URL(uri).pathname.replace(/^\//, '') || 'luxdrive';
      const db = client.db(dbName);
      const existing = await db.collection('User').findOne({ email });
      await client.close();
      if (existing) return res.status(400).json({ error: 'Email already in use' });
    } else {
      throw checkErr;
    }
  }

  const hashed = await bcrypt.hash(password, 10);

  try {
    const user = await prisma.user.create({ data: { name, email, password: hashed, role: 'user' } });
    const token = jwt.sign({ userId: user.id, role: user.role }, process.env.JWT_SECRET || 'dev', { expiresIn: '7d' });
    return res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
  } catch (innerErr) {
    if (innerErr && innerErr.code === 'P2031') {
      const { MongoClient } = require('mongodb');
      require('dotenv').config();
      const uri = process.env.MONGODB_URI;
      const client = new MongoClient(uri);
      await client.connect();
      const dbName = new URL(uri).pathname.replace(/^\//, '') || 'luxdrive';
      const db = client.db(dbName);

      const insertRes = await db.collection('User').insertOne({ name, email, password: hashed, role: 'user', createdAt: new Date() });
      let user = await db.collection('User').findOne({ _id: insertRes.insertedId });
      user.id = user._id.toString(); delete user._id;
      await client.close();

      const token = jwt.sign({ userId: user.id, role: user.role }, process.env.JWT_SECRET || 'dev', { expiresIn: '7d' });
      return res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
    }
    throw innerErr;
  }
});

// login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'Missing fields' });

  // try Prisma for reads, fall back to native Mongo on P2031
  let user;
  try {
    user = await prisma.user.findUnique({ where: { email } });
  } catch (innerErr) {
    if (innerErr && innerErr.code === 'P2031') {
      const { MongoClient } = require('mongodb');
      require('dotenv').config();
      const uri = process.env.MONGODB_URI;
      const client = new MongoClient(uri);
      await client.connect();
      const dbName = new URL(uri).pathname.replace(/^\//, '') || 'luxdrive';
      const db = client.db(dbName);
      const doc = await db.collection('User').findOne({ email });
      await client.close();
      if (doc) {
        user = { id: doc._id.toString(), name: doc.name, email: doc.email, password: doc.password, role: doc.role };
      }
    } else {
      throw innerErr;
    }
  }

  if (!user) return res.status(400).json({ error: 'Invalid credentials' });

  const ok = await bcrypt.compare(password, user.password);
  if (!ok) return res.status(400).json({ error: 'Invalid credentials' });

  const token = jwt.sign({ userId: user.id, role: user.role }, process.env.JWT_SECRET || 'dev', { expiresIn: '7d' });
  res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
});

// me
router.get('/me', auth, async (req, res) => {
  res.json({ user: req.user });
});

module.exports = router;