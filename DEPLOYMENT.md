# LuxDrive Deployment Guide

## Environment Variables Setup

### Frontend Deployment (`frontend/.env`)
When deploying, you must set these environment variables:

```env
# Backend API URL - CRITICAL: Must point to your deployed backend
VITE_API_BASE=https://your-deployed-backend-url.com

# Razorpay Production Key (switch to live keys in production)
VITE_RAZORPAY_KEY=rzp_live_YOUR_LIVE_KEY_ID
```

**Important Notes:**
- `VITE_API_BASE` must NOT be `http://localhost:5002` in production
- Replace with your actual backend URL (e.g., `https://api.luxdrive.com` or Heroku app URL)
- Use Razorpay **live keys** in production, not test keys

### Backend Deployment (`backend/.env`)
```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/luxdrive
RAZORPAY_KEY_ID=rzp_live_YOUR_KEY_ID
RAZORPAY_KEY_SECRET=YOUR_SECRET
RAZORPAY_WEBHOOK_SECRET=YOUR_WEBHOOK_SECRET
JWT_SECRET=use-a-strong-random-string
PORT=5002
NODE_ENV=production
ADMIN_EMAIL=admin@luxdrive.com
ADMIN_PASSWORD=your-secure-password
```

## GitHub Actions / CI/CD Setup

Add secrets to your GitHub repository:
1. Go to **Settings → Secrets and variables → Actions**
2. Add these secrets:
   - `VITE_API_BASE`: Your backend URL
   - `VITE_RAZORPAY_KEY`: Razorpay live key
   - `MONGODB_URI`: MongoDB Atlas connection string
   - `RAZORPAY_KEY_ID`: Razorpay key ID
   - `RAZORPAY_KEY_SECRET`: Razorpay secret
   - `JWT_SECRET`: A random secure string

## Deployment Platform Examples

### Vercel (Frontend)
1. Connect GitHub repo
2. Set environment variables in project settings
3. Deploy

### Heroku (Backend)
```bash
heroku config:set VITE_API_BASE=https://your-backend.herokuapp.com
heroku config:set RAZORPAY_KEY_ID=rzp_live_...
heroku config:set RAZORPAY_KEY_SECRET=...
# etc.
```

### Railway / Render
Set environment variables in the dashboard and redeploy.

## Common Issues

### ❌ Payment Not Working After Deploy
**Cause:** `VITE_API_BASE` still points to `localhost`
**Fix:** Update to production backend URL

### ❌ Razorpay Returns Error
**Cause:** Using test keys in production
**Fix:** Update `VITE_RAZORPAY_KEY` and backend `RAZORPAY_KEY_ID` to live keys

### ❌ CORS Errors
**Cause:** Backend not allowing frontend origin
**Fix:** Update CORS in backend to include your frontend domain

## Verification Checklist
- [ ] Frontend `.env` has production API URL (not localhost)
- [ ] Razorpay keys are live keys (not test keys)
- [ ] Backend `.env` matches frontend's `VITE_API_BASE`
- [ ] MongoDB connection string is for production database
- [ ] Both services are deployed and running
