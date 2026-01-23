# LuxDrive Backend

Quickstart (local dev with SQLite):

1. Copy `.env.example` to `.env` and (optionally) set `JWT_SECRET`.
2. cd backend
3. npm install
4. npx prisma generate
5. npx prisma db push
6. npm run seed
7. npm run dev

API endpoints:
- POST /api/auth/signup
- POST /api/auth/login
- GET /api/auth/me (requires Bearer token)
- GET /api/cars
- GET /api/cars/:id
- POST /api/cars (admin)
- PATCH /api/cars/:id (admin)
- DELETE /api/cars/:id (admin)
- POST /api/bookings (requires auth)
- GET /api/bookings (requires auth)
- POST /api/payments/create-order (requires auth)
- POST /api/payments/verify (requires auth)
- POST /api/payments/webhook (optional public webhook)

---

## Payments (Razorpay)

We added a simple Razorpay integration. Environment variables (add these to `.env`):

- `RAZORPAY_KEY_ID` - your Razorpay API key id
- `RAZORPAY_KEY_SECRET` - your Razorpay secret (server only)
- `RAZORPAY_WEBHOOK_SECRET` - optional webhook secret for verifying webhook signatures

Server endpoints:

- POST `/api/payments/create-order` (authenticated) — body: `{ carId, startDate, endDate }`.
  - Creates a Razorpay order (when reachable) and a `pending` booking. Returns `{ orderId, keyId, amount, bookingId }`.
  - If Razorpay order creation fails (or auth issue), the server still creates a pending booking and returns a warning.

- POST `/api/payments/verify` (authenticated) — body: `{ razorpay_order_id, razorpay_payment_id, razorpay_signature, bookingId }`.
  - Verifies the HMAC signature using `RAZORPAY_KEY_SECRET` and marks the booking as `confirmed`.

- POST `/api/payments/webhook` (public) — optional webhook endpoint.
  - Verifies webhook signature with `RAZORPAY_WEBHOOK_SECRET` (if set) and handles `payment.captured` events by setting matching booking(s) to `confirmed`.

Testing:

- Tests use a mocked `razorpay` SDK. Run `npm test` to execute the test suite including payments tests.

Switch to PostgreSQL: change `DATABASE_URL` and run `npx prisma migrate dev --name init`.
