# Netlify Deployment Guide for LuxDrive

## Prerequisites
- Netlify account (free at netlify.com)
- Backend deployed somewhere (Heroku, Railway, Render, AWS, etc.)
- GitHub repository with your LuxDrive code

## Step 1: Deploy Backend First
Deploy your backend to any platform and get the URL. Examples:
- **Heroku**: `https://your-app-name.herokuapp.com`
- **Railway**: `https://your-app-name.up.railway.app`
- **Render**: `https://your-app-name.onrender.com`

Note: Make sure your backend `.env` has live Razorpay keys:
```env
RAZORPAY_KEY_ID=rzp_live_YOUR_KEY_ID
RAZORPAY_KEY_SECRET=YOUR_SECRET
```

## Step 2: Connect GitHub to Netlify
1. Go to [netlify.com](https://netlify.com)
2. Click **"New site from Git"**
3. Choose **GitHub** and authorize
4. Select your `LuxDrive` repository
5. Choose the `frontend` folder as the **Base directory**
6. Netlify will auto-detect: `npm run build`
7. Publish directory: `dist`
8. Click **Deploy site**

## Step 3: Set Environment Variables
After the initial deploy fails (because API_BASE is localhost), fix it:

### Option A: Netlify Dashboard (Recommended)
1. Go to your Netlify site dashboard
2. **Site settings → Build & deploy → Environment**
3. Add these variables:
   ```
   VITE_API_BASE = https://your-backend-url.com
   VITE_RAZORPAY_KEY = rzp_live_YOUR_LIVE_KEY_ID
   ```
4. Clear cache and trigger redeploy

### Option B: Environment File (netlify.toml)
Already configured! The `netlify.toml` file in your frontend folder has both development and production setups.

**To use:** Update these values in `frontend/netlify.toml`:
```toml
[env.production]
  VITE_API_BASE = "https://your-actual-backend-url.com"
  VITE_RAZORPAY_KEY = "rzp_live_YOUR_LIVE_KEY"
```

## Step 4: Update Backend CORS
Your backend must allow requests from your Netlify frontend domain.

In `backend/src/index.js`, update CORS:
```javascript
const cors = require('cors');

app.use(cors({
  origin: [
    'http://localhost:5173',                    // Local dev
    'https://your-netlify-site.netlify.app',   // Your Netlify domain
    'https://your-custom-domain.com'            // If you add custom domain
  ],
  credentials: true
}));
```

## Step 5: Verify Deployment

### Test Payment Flow:
1. Go to `https://your-netlify-site.netlify.app`
2. Sign up or login
3. Browse cars and try to book
4. Complete payment with test Razorpay keys first
5. Check browser console (F12) for any errors

### Check API Calls:
1. Open browser DevTools (F12)
2. Go to Network tab
3. Try booking a car
4. You should see requests to `https://your-backend-url.com/api/...`
5. NOT to `localhost`

## Step 6: Custom Domain (Optional)
1. **Site settings → Domain management → Add custom domain**
2. Follow Netlify's DNS instructions
3. Update `VITE_API_BASE` and backend CORS with new domain

## Step 7: Use Live Razorpay Keys
Once everything works with **test keys**, switch to **live keys**:

1. Get live keys from Razorpay dashboard
2. Update `frontend` `.env` and Netlify dashboard:
   ```
   VITE_RAZORPAY_KEY = rzp_live_YOUR_LIVE_KEY_ID
   ```
3. Update `backend` `.env`:
   ```
   RAZORPAY_KEY_ID = rzp_live_YOUR_LIVE_KEY_ID
   RAZORPAY_KEY_SECRET = YOUR_LIVE_SECRET
   ```
4. Redeploy both

## Troubleshooting Payment Issues

### ❌ "Payment not working after deploy"
**Check:**
- [ ] `VITE_API_BASE` is NOT `localhost` on Netlify
- [ ] Backend URL is actually running
- [ ] Razorpay keys are live (not test)

**Fix:**
```bash
# In Netlify dashboard
VITE_API_BASE = https://your-backend-url.com
```

### ❌ CORS errors in console
**Fix in backend:**
```javascript
app.use(cors({
  origin: 'https://your-netlify-site.netlify.app',
  credentials: true
}));
```

### ❌ "Invalid Razorpay key"
**Check:**
- Frontend `VITE_RAZORPAY_KEY` matches Razorpay account
- Backend `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` match

### ❌ 404 on API calls
**Fix:** Check that backend is actually deployed and running at the URL

## Environment Variables Checklist

| Variable | Frontend | Backend | Value |
|----------|----------|---------|-------|
| `VITE_API_BASE` | ✅ | ❌ | `https://your-backend.com` |
| `VITE_RAZORPAY_KEY` | ✅ | ❌ | `rzp_live_...` |
| `RAZORPAY_KEY_ID` | ❌ | ✅ | From Razorpay |
| `RAZORPAY_KEY_SECRET` | ❌ | ✅ | From Razorpay |
| `MONGODB_URI` | ❌ | ✅ | MongoDB Atlas URL |
| `JWT_SECRET` | ❌ | ✅ | Random string |

## Quick Redeploy
After any changes:
1. Commit and push to GitHub
2. Netlify auto-deploys from `frontend` folder
3. OR manually trigger in Netlify: **Deploys → Trigger deploy**

## Need to Deploy Backend?
If you haven't deployed backend yet, choose one:
- **Heroku** (easy, free tier ending)
- **Railway** (pay-as-you-go, generous free tier)
- **Render** (good free tier)
- **AWS** (powerful, complex)

Let me know which backend platform and I can help!
