(async () => {
  const app = require('../src/index');
  const server = app.listen(0);
  const port = server.address().port;
  const API = `http://127.0.0.1:${port}`;

  let failed = false;
  const log = (ok, msg) => console.log((ok ? '\x1b[32m[OK]\x1b[0m' : '\x1b[31m[FAIL]\x1b[0m'), msg);

  try {
    const h = await fetch(`${API}/health`);
    const hj = await h.json().catch(() => ({}));
    log(h.status === 200 && hj.ok === true, `GET /health -> ${h.status}`);
    if (h.status !== 200) failed = true;

    const carsRes = await fetch(`${API}/api/cars`);
    const cars = await carsRes.json().catch(() => null);
    log(carsRes.status === 200 && Array.isArray(cars), `GET /api/cars -> ${carsRes.status} (count=${Array.isArray(cars)?cars.length:'?'} )`);
    if (carsRes.status !== 200) failed = true;

    // Login with admin
    const loginRes = await fetch(`${API}/api/auth/login`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: process.env.ADMIN_EMAIL || 'admin@luxdrive.com', password: process.env.ADMIN_PASSWORD || 'admin123' })
    });
    const loginJson = await loginRes.json().catch(() => ({}));
    log(loginRes.ok && loginJson.token, `POST /api/auth/login -> ${loginRes.status}`);
    if (!loginRes.ok) failed = true;

    let token = loginJson.token;
    if (token) {
      // Create a test car (admin route)
      const carRes = await fetch(`${API}/api/cars`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ name: `Smoke Test Car ${Date.now()}`, brand: 'Smoke', price: 10 })
      });
      const carJson = await carRes.json().catch(() => ({}));
      log(carRes.status === 201 && carJson.id, `POST /api/cars (admin) -> ${carRes.status}`);
      if (carRes.status !== 201) failed = true;

      const createdCarId = carJson.id;
      if (createdCarId) {
        // Create a razorpay order and pending booking
        const orderRes = await fetch(`${API}/api/payments/create-order`, {
          method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({ carId: createdCarId, startDate: new Date().toISOString(), endDate: new Date(Date.now() + 86400000).toISOString() })
        });
        const orderJson = await orderRes.json().catch(() => ({}));
        log(orderRes.ok && (orderJson.orderId || orderJson.bookingId), `POST /api/payments/create-order -> ${orderRes.status}`);
        if (!orderRes.ok) failed = true;

        // Create booking (non-payment test)
        const bookingRes = await fetch(`${API}/api/bookings`, {
          method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({ carId: createdCarId, startDate: new Date().toISOString(), endDate: new Date(Date.now() + 86400000).toISOString() })
        });
        const bookingJson = await bookingRes.json().catch(() => ({}));
        log(bookingRes.ok && bookingJson.id, `POST /api/bookings -> ${bookingRes.status}`);
        if (!bookingRes.ok) failed = true;
      }
    }

  } catch (err) {
    console.error(err);
    failed = true;
  } finally {
    server.close();
  }

  if (failed) {
    console.error('\nSome smoke tests failed.');
    process.exit(1);
  } else {
    console.log('\nAll smoke tests passed ✅');
    process.exit(0);
  }
})();