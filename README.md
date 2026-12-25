# IntelliTrip

**Live site:** https://intellitrip-fawn.vercel.app

Plans trips across India: a plan for each day, live weather, maps, hidden gems, saved bookings, shared expenses and emergency help. In English, Hindi and Marathi.

## What is inside

| Part | Built with |
| --- | --- |
| `frontend/` | React, Vite, Tailwind CSS, Leaflet |
| `backend/` | Express, Prisma, PostgreSQL with pgvector |
| `api/` | The entry point that runs the backend on Vercel |

| Feature | Service | Needs a key |
| --- | --- | --- |
| AI plans and embeddings | Google Gemini | Yes |
| Travel guide passages | Wikivoyage | No |
| Email codes | Any SMTP mailbox, such as Gmail | Yes |
| Weather and place search | Open-Meteo | No |
| Map, hospitals, police | OpenStreetMap | No |
| Driving distance | OSRM | No |
| Photos | Wikimedia Commons | No |
| Text message codes | Twilio | Optional |
| Selling Premium | Razorpay | Optional |

A feature whose key is missing is switched off, never simulated. Without Gemini, plans are built from the destination guides and say so. Flights, trains, stays and cabs open on the booking company's own site.

## How the AI planner works (RAG)

The planner does not rely on what the model remembers. It retrieves facts first and gives them to Gemini with the request. The code is in `backend/src/rag/`.

1. **Index.** The first time a destination is asked for, `retriever.js` collects our own places and up to five Wikivoyage articles about the area. `chunks.js` cuts the articles into passages of up to 1,000 characters at their headings. Gemini turns every passage into an embedding of 768 numbers, stored in PostgreSQL in a pgvector column. Articles are fetched again after 90 days.
2. **Retrieve.** The request (destination, month, trip type, interests, notes) is turned into an embedding too. PostgreSQL returns the places and passages of that destination with the smallest cosine distance to it.
3. **Generate.** Those passages go into the prompt with the live forecast and the drive. Gemini returns JSON, which is checked against a schema before it is saved. The trip page links to the articles that were looked up.

If retrieval fails, the plan is made from the destination guide and the weather, as before. The search is exact and needs no vector index, because it only compares the passages of one destination.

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
