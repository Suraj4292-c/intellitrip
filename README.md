# IntelliTrip

**Live site:** https://intellitrip-fawn.vercel.app

Plans trips across India: a plan for each day, live weather, maps, hidden gems, saved bookings, shared expenses and emergency help. In English, Hindi and Marathi.

## What is inside

| Part | Built with |
| --- | --- |
| `frontend/` | React, Vite, Tailwind CSS, Leaflet |
| `backend/` | Express, Prisma, PostgreSQL |
| `api/` | The entry point that runs the backend on Vercel |

| Feature | Service | Needs a key |
| --- | --- | --- |
| AI plans | Google Gemini | Yes |
| Email codes | Any SMTP mailbox, such as Gmail | Yes |
| Weather and place search | Open-Meteo | No |
| Map, hospitals, police | OpenStreetMap | No |
| Driving distance | OSRM | No |
| Photos | Wikimedia Commons | No |
| Text message codes | Twilio | Optional |
| Selling Premium | Razorpay | Optional |

A feature whose key is missing is switched off, never simulated. Without Gemini, plans are built from the destination guides and say so. Flights, trains, stays and cabs open on the booking company's own site.

## Run it on your computer

You need Node.js 22 and Docker (or your own PostgreSQL).

```bash
npm install
docker compose up -d
cp .env.example backend/.env      # the defaults work on your own computer
node backend/scripts/deploy-db.js # creates the tables and the guides
npm run dev                       # http://localhost:5173
```

## Tests

The server tests use a second database so your data is safe:

```bash
docker compose exec postgres createdb -U intellitrip intellitrip_test
DATABASE_URL=postgresql://intellitrip:local@localhost:5432/intellitrip_test npm exec -w backend prisma migrate deploy
npm test
```

## Deploy on Vercel

1. Import the repository. `vercel.json` already has the settings.
2. Under **Storage**, create a Neon Postgres database and connect it. That sets `DATABASE_URL`.
3. Under **Settings > Environment Variables**, add the keys you want from `.env.example`.
4. Redeploy. Each deployment updates the tables and adds any missing guides.

## Free and Premium

| | Free | Premium |
| --- | --- | --- |
| AI plans | 5 a day | Unlimited |
| Trip length | 7 days | 21 days |

An account is Premium when it paid through Razorpay, when an administrator granted it, or when its **verified** email is in `PREMIUM_EMAILS`. The server decides this on every request. `ADMIN_EMAILS` opens the admin area in the same way.
