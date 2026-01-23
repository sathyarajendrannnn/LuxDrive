require('dotenv').config();
const { MongoClient } = require('mongodb');
const path = require('path');
const { hash } = require('bcryptjs');
const { pathToFileURL } = require('url');

async function main() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error('MONGODB_URI not set in env');

  const client = new MongoClient(uri);
  await client.connect();
  const dbName = new URL(uri).pathname.replace(/^\//, '') || 'luxdrive';
  const db = client.db(dbName);

  console.log('Seeding cars (native Mongo)...');
  const carsPath = path.join(__dirname, '..', '..', 'frontend', 'src', 'data', 'carsData.js');
  const mod = await import(pathToFileURL(carsPath).href);
  const carsData = mod.carsData || mod.default || [];

  const carsCol = db.collection('Car');

  for (const c of carsData) {
    const data = {
      name: c.name,
      brand: c.brand,
      price: c.price,
      image: c.image,
      description: c.description,
      year: c.year,
      seating: c.seating,
      fuelType: c.fuelType,
      mileage: c.mileage,
      transmission: c.transmission,
      features: c.features || [],
      category: c.category,
      rating: c.rating,
      horsepower: c.horsepower,
      createdAt: new Date(),
    };

    await carsCol.updateOne({ name: c.name }, { $set: data }, { upsert: true });
  }
  console.log('Done seeding cars.');

  // Seed admin user if provided in env
  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (adminEmail && adminPassword) {
    console.log('Seeding admin user...');
    const hashed = await hash(adminPassword, 10);
    const usersCol = db.collection('User');
    await usersCol.updateOne(
      { email: adminEmail },
      { $set: { name: 'Admin', email: adminEmail, password: hashed, role: 'admin', createdAt: new Date() } },
      { upsert: true }
    );
    console.log('Admin user seeded.');
  }

  // Seed a test customer if provided in env (useful for local testing/QA)
  const customerEmail = process.env.CUSTOMER_EMAIL;
  const customerPassword = process.env.CUSTOMER_PASSWORD;
  if (customerEmail && customerPassword) {
    console.log('Seeding test customer...');
    const hashedCust = await hash(customerPassword, 10);
    const usersCol = db.collection('User');
    await usersCol.updateOne(
      { email: customerEmail },
      { $set: { name: 'Test Customer', email: customerEmail, password: hashedCust, role: 'customer', createdAt: new Date() } },
      { upsert: true }
    );
    console.log('Test customer seeded.');
  }

  await client.close();
}

main()
  .catch((e) => console.error(e));