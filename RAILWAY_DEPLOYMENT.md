# Railway Deployment Guide for LuxDrive Backend

## Prerequisites
- GitHub account with LuxDrive repo
- Razorpay account with live keys
- MongoDB Atlas (or existing MongoDB URI)
- Railway account (free at railway.app)

## Step 1: Prepare Backend for Production

### 1.1 Update CORS for Production
In `backend/src/index.js`, update CORS to allow Vercel frontend:

```javascript
const cors = require('cors');

app.use(cors({
  origin: [
    'http://localhost:5173',              // Local dev
    'http://localhost:5002',              // Local API
    'https://lux-drive-car.vercel.app',   // Your Vercel frontend URL
    'https://your-custom-domain.com'      // If you have a custom domain
  ],
  credentials: true
}));
```

### 1.2 Verify Environment Variables
Check `backend/.env` has:
```env
MONGODB_URI=mongodb://...
RAZORPAY_KEY_ID=rzp_live_...
RAZORPAY_KEY_SECRET=...
JWT_SECRET=your-secret
PORT=5002
NODE_ENV=production
```

### 1.3 Create Railway Config (Optional)
Create `backend/railway.json`:
```json
{
  "name": "luxdrive-backend",
  "runtime": "nodejs",
  "startCommand": "npm start"
}
```

## Step 2: Deploy to Railway

### 2.1 Go to Railway
1. Visit [railway.app](https://railway.app)
2. Click **"New Project"**
3. Select **"Deploy from GitHub repo"**

### 2.2 Connect GitHub
1. Click **"GitHub"** (or authorize if first time)
2. Select repository: `sathyarajendrannnn/LuxDrive`
3. Click **"Deploy"**

### 2.3 Configure Railway
1. In project settings, select **"Scope"** → `backend` folder
   - Or add root file: `backend/package.json`
2. Build command: `npm install` (auto-detected)
3. Start command: `npm start` (auto-detected from package.json)
4. Port: `5002` (from `backend/package.json` script)

### 2.4 Add Environment Variables
In Railway dashboard:
1. Click **"Variables"** tab
2. Add each variable:
   ```
   MONGODB_URI = mongodb+srv://...
   RAZORPAY_KEY_ID = rzp_live_...
   RAZORPAY_KEY_SECRET = ...
   JWT_SECRET = your-random-secret
   PORT = 5002
   NODE_ENV = production
   ADMIN_EMAIL = admin@luxdrive.com
   ADMIN_PASSWORD = secure-password
   CUSTOMER_EMAIL = customer@example.com
   CUSTOMER_PASSWORD = secure-password
   ```

3. Click **"Deploy"**

## Step 3: Get Backend URL

After deployment completes:
1. In Railway dashboard, look for **"Deployments"**
2. Find the deployed URL (e.g., `https://luxdrive-backend-prod.up.railway.app`)
3. Test it: Visit `https://your-backend-url.com/health`
   - Should return: `{"ok":true}`

## Step 4: Update Vercel Frontend

1. Go to **Vercel Dashboard** → Your `lux-drive-car` project
2. **Settings → Environment Variables**
3. Update:
   ```
   VITE_API_BASE = https://your-railway-backend-url.com
   VITE_RAZORPAY_KEY = rzp_live_...
   ```
4. **Redeploy** (or manually trigger deployment)

## Step 5: Update Backend CORS

In `backend/src/index.js`, update with your exact Vercel URL:
```javascript
app.use(cors({
  origin: [
    'http://localhost:5173',
    'https://lux-drive-car.vercel.app',  // Your exact Vercel URL
  ],
  credentials: true
}));
```

Then redeploy backend on Railway.

## Step 6: Seed Database (Optional)

Connect to your backend and seed test data:
```bash
cd backend
npm run seed
```

Or manually via Railway logs to verify connection.

## Step 7: Test Payment Flow

1. Go to `https://lux-drive-car.vercel.app`
2. Sign up with test credentials
3. Browse cars and book one
4. Complete payment with Razorpay test keys
5. Check browser console (F12) for errors

### Expected Flow:
- ✅ Click "Book Now" → Form appears
- ✅ Fill form → Submit
- ✅ Razorpay popup appears
- ✅ Complete payment
- ✅ See confirmation page with profile button

## Troubleshooting

### ❌ "CORS Error" or "Failed to fetch"
**Fix:** Update CORS in `backend/src/index.js` with correct Vercel URL

### ❌ "VITE_API_BASE is localhost"
**Fix:** Update Vercel environment variable and redeploy

### ❌ "Invalid Razorpay key"
**Check:**
- Razorpay live keys are in backend env
- Frontend has `rzp_live_...` key (not test key)

### ❌ Payment creates order but fails at verification
**Check:**
- MongoDB connection is working
- Razorpay webhook secret is correct

### ❌ Database connection fails
**Check:**
- MongoDB Atlas IP whitelist includes Railway IPs
- Connection string is correct in `MONGODB_URI`

## Verify Deployment

### Check Backend Logs
In Railway dashboard:
1. Click **"Logs"** tab
2. Should see: `Server listening on 5002`
3. No connection errors

### Check Health Endpoint
```bash
curl https://your-backend-url.com/health
# Should return: {"ok":true}
```

### Check API Endpoint
```bash
curl https://your-backend-url.com/api/cars
# Should return: [array of cars]
```

## Next Steps

- [ ] Backend deployed and running on Railway
- [ ] Environment variables set on Railway
- [ ] CORS updated for production Vercel URL
- [ ] Vercel environment variables updated
- [ ] Frontend redeployed
- [ ] Test payment flow works
- [ ] Switch to live Razorpay keys when ready

## Quick Reference

| Item | Value |
|------|-------|
| Backend URL | `https://your-railway-url.com` |
| Health Check | `https://your-railway-url.com/health` |
| Frontend URL | `https://lux-drive-car.vercel.app` |
| API Base | Must be set in Vercel env vars |
| Database | MongoDB Atlas URI |
| Port | 5002 |

---

**Need help?** Check Railway logs or Vercel deployment logs for detailed error messages.
