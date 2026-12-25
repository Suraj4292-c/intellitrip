# IntelliTrip - Deployment Guide

This guide covers local production-style deployment. Managed-hosting specifics (Render, Railway,
Vercel, etc.) change frequently - the steps below are host-agnostic.

## 1. Database

Provision a PostgreSQL 14+ instance (managed: Render/Railway/Supabase/RDS, or self-hosted via
the provided `docker-compose.yml`). Set `DATABASE_URL` accordingly, then run:

```bash
cd backend
npx prisma migrate deploy   # applies committed migrations, does NOT prompt or generate new ones
npx prisma db seed          # optional in production - seeds demo destinations/admin user
```

## 2. Backend

```bash
cd backend
npm ci
npm run build       # runs `prisma generate`
NODE_ENV=production node src/server.js
```

Set every variable from `backend/.env.example` in your hosting provider's environment settings.
At minimum for a functioning (if partly Development Mode) deployment: `DATABASE_URL`,
`JWT_SECRET`, `JWT_REFRESH_SECRET`, `CLIENT_URL` (your deployed frontend origin, for CORS).

Recommended process manager: `pm2` or your platform's built-in restart policy. The server reads
`PORT` from the environment (defaults to 5000).

## 3. Frontend

```bash
cd frontend
npm ci
npm run build        # outputs frontend/dist
```

Serve `frontend/dist` as a static site (Netlify, Vercel, S3+CloudFront, or Nginx). Set
`VITE_API_BASE_URL` to your deployed backend's `/api` URL **before building** (Vite inlines env
vars at build time, not runtime).

## 4. CORS & cookies

The backend's CORS config (`app.js`) allows only `CLIENT_URL`. Update it to your deployed
frontend origin. Auth uses a Bearer JWT in `localStorage`, not cookies, so no
`SameSite`/cross-site cookie configuration is needed.

## 5. Razorpay webhook (optional, for production-grade payment confirmation)

For a production deployment you would add a `POST /api/payments/webhook` endpoint verified with
`RAZORPAY_WEBHOOK_SECRET` as a second source of truth alongside the client-side `verify` call,
so a payment is confirmed even if the browser tab closes before the checkout handler fires. This
project ships the client-verification flow (`/api/payments/verify`); the webhook secret is
already in the env template for when you extend it.

## 6. Docker Compose (database only)

```bash
docker compose up -d          # starts PostgreSQL (and optional pgAdmin with --profile tools)
docker compose down           # stops it
docker compose down -v        # stops it AND deletes the data volume
```

## 7. Health check

`GET /health` reports which integrations are running in Development Mode - use it as your
platform's health-check URL and as a quick post-deploy sanity check.

## 8. Environment checklist before going live

- [ ] Strong, unique `JWT_SECRET` / `JWT_REFRESH_SECRET` (never the `.env.example` placeholder)
- [ ] `NODE_ENV=production`
- [ ] `CLIENT_URL` matches the deployed frontend's exact origin
- [ ] Google Maps key restricted by HTTP referrer to your production domain
- [ ] Razorpay switched from test keys to live keys only after real KYC/business verification
- [ ] Database backups configured (managed Postgres providers usually offer this out of the box)
