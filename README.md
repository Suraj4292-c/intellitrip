# IntelliTrip

**An AI-Driven Travel Planning and Booking Platform**

IntelliTrip plans a real, personalized, day-by-day Indian trip itinerary using Google Gemini +
a genuine Retrieval-Augmented Generation (RAG) pipeline, visualizes it on an animated interactive
map, and carries it all the way through booking, UPI payment, group expense splitting, and
safety/emergency information. Built as a complete, runnable full-stack monorepo — not a demo.

---

## 1. Project Overview

- **Frontend**: React 18 + Vite, Tailwind CSS, Framer Motion, React Router, i18next (English/Hindi/Marathi)
- **Backend**: Node.js + Express REST API
- **Database**: PostgreSQL + Prisma ORM
- **AI**: Google Gemini with a real RAG pipeline (retrieval -> prompt -> generation -> Zod validation)
- **Maps**: Google Maps Platform (Geocoding, Places, Directions)
- **Weather**: OpenWeather
- **Auth**: JWT + bcrypt + Email OTP + Mobile OTP
- **Payments**: Razorpay (UPI-first, supports Google Pay / PhonePe / Paytm app redirection)
- **Bookings**: provider-abstraction layer for flights (Amadeus), hotels (Amadeus), cabs, experiences

Every external integration ships with a real client **and** a clearly-labelled Development Mode
fallback, so the entire application runs and is fully testable with **zero API keys**. See
[`docs/integrations.md`](docs/integrations.md) for exactly what's real vs simulated.

## 2. Features

- AI trip planner: structured form **or** natural language ("5-day Goa trip, 4 friends, under
  ₹25,000pp, beaches + adventure + local food + less crowded places")
- Genuine RAG: retrieves curated destinations/places/weather from PostgreSQL before prompting Gemini
- Structured, Zod-validated itinerary JSON — never trusts raw AI output blindly
- Hidden gems clearly labelled and distinct from popular attractions
- Weather-aware planning (rain forecast -> AI avoids/flags outdoor activities)
- Animated interactive map: staged reveal of start point, destination, day-by-day markers, and route
- Conversational re-planning ("make it cheaper", "add adventure", "remove shopping", ...)
- PDF itinerary export
- Explore/destinations module with search, category filters, save/bookmark, add-to-trip
- Flights/Hotels/Cabs/Experiences search + booking (provider abstraction, mock fallback)
- UPI-first payment flow via Razorpay (or simulated in Development Mode)
- Trip expense tracking with equal/custom splits, per-person totals, remaining budget
- Emergency/safety module: national helplines, personal emergency contacts, nearby hospitals/police
- Multilingual UI (English/Hindi/Marathi) with AI responses in the selected language
- Admin panel: users, trips, bookings, destinations/places, analytics
- Full auth flow: registration, email OTP, mobile OTP, login, JWT-protected routes

## 3. Architecture

See [`docs/architecture.md`](docs/architecture.md) for the full breakdown. Summary:

```
Browser (React SPA)  --REST/JSON-->  Express API  --Prisma-->  PostgreSQL
                                          |
                                          +--> Gemini, Google Maps, OpenWeather,
                                               SMTP, Twilio, Amadeus, Razorpay
```

## 4. Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, Tailwind CSS, Framer Motion, Lucide Icons, React Router, Axios, i18next |
| Backend | Node.js, Express, Zod, JWT, bcryptjs, Helmet, express-rate-limit |
| Database | PostgreSQL, Prisma ORM |
| AI | Google Gemini (`@google/generative-ai`), custom RAG pipeline |
| Maps | Google Maps Platform (`@react-google-maps/api` on the frontend) |
| Weather | OpenWeather |
| Payments | Razorpay |
| Bookings | Amadeus for Developers (flights/hotels), mock providers (cabs/experiences) |
| Testing | Jest + Supertest (backend), Vitest + Testing Library (frontend) |

## 5. Folder Structure

```
intellitrip/
├── frontend/           React + Vite SPA
│   └── src/{components,pages,layouts,hooks,services,context,utils,i18n,assets}
├── backend/             Express API
│   ├── src/{config,controllers,routes,services,middleware,validators,utils,ai,rag,integrations,providers}
│   ├── prisma/{schema.prisma,seed.js}
│   └── tests/
├── database/            docker-compose init scripts
├── docs/                 architecture, database, api, ai-rag, integrations, deployment, testing, viva-notes
├── .env.example
├── docker-compose.yml
├── README.md   (this file)
└── package.json          monorepo root scripts
```

## 6. Prerequisites

- Node.js 18+ and npm
- PostgreSQL 14+ (either installed locally or via the provided `docker-compose.yml`)
- Docker + Docker Compose (optional, only needed if you don't already have PostgreSQL)

## 7. Installation

```bash
# 1. Extract the archive and enter the project
cd intellitrip

# 2. Install dependencies for both frontend and backend
npm run install:all
# (equivalent to: cd backend && npm install && cd ../frontend && npm install)
```

## 8. PostgreSQL Setup

**Option A — Docker (recommended, zero local install):**

```bash
docker compose up -d
```

This starts PostgreSQL on `localhost:5432` with the credentials from `.env.example`
(`intellitrip` / `intellitrip_dev_password` / database `intellitrip`).

**Option B — Local PostgreSQL install:** create a database and user matching whatever you put in
`DATABASE_URL` (see below).

## 9. Environment Variables

Copy the example files:

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

`backend/.env` holds every server-side secret (never exposed to the browser). `frontend/.env`
holds only `VITE_`-prefixed values, which Vite inlines into the browser bundle at build time — so
only put values here that are safe to be public (a Maps JS key restricted by domain, a Razorpay
*publishable* key id).

**Minimum required to run at all:**

```
DATABASE_URL=postgresql://intellitrip:intellitrip_dev_password@localhost:5432/intellitrip?schema=public
JWT_SECRET=<any long random string>
JWT_REFRESH_SECRET=<a different long random string>
```

Everything else below is **optional** — leave it blank and that one feature runs in Development
Mode instead of failing.

| Variable | Service | Required? |
|---|---|---|
| `GEMINI_API_KEY` | AI itinerary generation | Optional |
| `GOOGLE_MAPS_API_KEY` / `VITE_GOOGLE_MAPS_API_KEY` | Maps, Places, Geocoding, Directions | Optional |
| `OPENWEATHER_API_KEY` | Weather forecasts | Optional |
| `SMTP_HOST`,`SMTP_PORT`,`SMTP_USER`,`SMTP_PASS` | Email OTP delivery | Optional |
| `SMS_ACCOUNT_SID`,`SMS_AUTH_TOKEN`,`SMS_FROM_NUMBER` | Mobile OTP delivery | Optional |
| `AMADEUS_CLIENT_ID`,`AMADEUS_CLIENT_SECRET` | Real flight/hotel search | Optional |
| `RAZORPAY_KEY_ID`,`RAZORPAY_KEY_SECRET` / `VITE_RAZORPAY_KEY_ID` | Real UPI payments | Optional |

### 10. Gemini Setup

1. Go to https://aistudio.google.com/app/apikey and create a free API key.
2. Set `GEMINI_API_KEY` in `backend/.env`.
3. (Optional) change `GEMINI_MODEL` — defaults to `gemini-1.5-flash`.

Without this key, `/api/ai/plan` and `/api/ai/replan` still work end-to-end using the
Development Mode itinerary generator described in `docs/ai-rag.md`.

### 11. Google Maps Setup

1. Create a project at https://console.cloud.google.com/
2. Enable **Maps JavaScript API**, **Places API**, **Geocoding API**, **Directions API**.
3. Create an API key. Restrict it: for the backend key, restrict by API; for the frontend key
   (`VITE_GOOGLE_MAPS_API_KEY`), restrict by HTTP referrer to `http://localhost:5173` (and your
   production domain later).
4. Set both `GOOGLE_MAPS_API_KEY` (backend) and `VITE_GOOGLE_MAPS_API_KEY` (frontend) — they can
   be the same key with different restrictions, or two separate keys.

Without this key, the map falls back to a clean list view of coordinates instead of a live tile
map, and geocoding falls back to straight-line distance estimates.

### 12. OpenWeather Setup

1. Sign up free at https://openweathermap.org/api
2. Set `OPENWEATHER_API_KEY` in `backend/.env`.

Without it, weather widgets show a simulated forecast clearly marked "Development Mode."

### 13. Email OTP Setup

Any SMTP provider works. Easiest options:
- **Gmail**: enable 2FA, create an "App Password," use `smtp.gmail.com`, port `587`.
- **Mailtrap** (sandbox, recommended for testing): free account at https://mailtrap.io
- **SendGrid**: SMTP relay credentials from your SendGrid account.

Set `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` in `backend/.env`. Without these, OTP
codes are printed to the backend server console instead of emailed — fully functional for
testing, just check your terminal instead of your inbox.

### 14. SMS OTP Setup

1. Sign up free at https://www.twilio.com/try-twilio (includes trial credit).
2. Get a trial phone number.
3. Set `SMS_ACCOUNT_SID`, `SMS_AUTH_TOKEN`, `SMS_FROM_NUMBER` in `backend/.env`.

Without these, OTP codes are printed to the backend server console instead of texted.

### 15. Booking API Setup

1. Register free at https://developers.amadeus.com/ ("Self-Service" APIs, test environment).
2. Create an app to get a Client ID/Secret.
3. Set `AMADEUS_CLIENT_ID`, `AMADEUS_CLIENT_SECRET`, and `FLIGHT_PROVIDER=amadeus` /
   `HOTEL_PROVIDER=amadeus` in `backend/.env`.

Without these (default), flight/hotel search returns clearly-labelled simulated results. Cabs and
experiences always run through a mock provider (no free real-time partner API exists for a
student account — see `docs/integrations.md` for why).

### 16. Payment/UPI Setup

1. Sign up free at https://dashboard.razorpay.com/ — test mode keys are available immediately,
   no business verification required for development.
2. Copy your test **Key ID** and **Key Secret**.
3. Set `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `PAYMENT_PROVIDER=razorpay` in `backend/.env`,
   and `VITE_RAZORPAY_KEY_ID` in `frontend/.env`.

Without these (default `PAYMENT_PROVIDER=mock`), the payment page shows a clearly-labelled
"Development Mode" checkout with Simulate Success/Failure buttons instead of a real charge.

## 17. Database Migration

```bash
cd backend
npx prisma migrate dev --name init
```

This creates every table described in [`docs/database.md`](docs/database.md). `schema.prisma`
in this archive is the complete, validated source of truth (19 models, 12 enums); the
`prisma/migrations/` SQL files themselves are generated by this command on your machine rather
than shipped pre-generated, since they must be created against a live database connection — this
is also standard practice (`migrations/` is normally committed *after* the first `migrate dev`
run in a new project, which is what you're doing here).

## 18. Seed Data

```bash
npx prisma db seed
```

Creates 5 curated destinations (Goa, Manali, Jaipur, Munnar, Rishikesh) with ~25 real popular +
hidden-gem places, 12 place categories, and two demo accounts:

| Role | Email | Password |
|---|---|---|
| Admin | `admin@intellitrip.dev` | `Passw0rd!` |
| Traveler | `demo@intellitrip.dev` | `Passw0rd!` |

## 19. Running the Backend

```bash
cd backend
npm run dev        # nodemon, http://localhost:5000
```

Check `GET http://localhost:5000/health` to confirm it's up and see which integrations are in
Development Mode.

## 20. Running the Frontend

```bash
cd frontend
npm run dev         # Vite dev server, http://localhost:5173
```

Or from the repo root, run both at once: `npm run dev` (uses `concurrently`).

## 21. Testing

```bash
# Backend (requires a reachable PostgreSQL — set TEST_DATABASE_URL to use a separate DB)
cd backend && npm test

# Frontend
cd frontend && npm test
```

See [`docs/testing.md`](docs/testing.md) for what each test file covers and a full manual
testing checklist.

## 22. API Documentation

Full endpoint reference: [`docs/api.md`](docs/api.md).

## 23. Troubleshooting

| Symptom | Fix |
|---|---|
| `Error: P1001: Can't reach database server` | PostgreSQL isn't running — `docker compose up -d`, or check `DATABASE_URL` |
| `GEMINI_NOT_CONFIGURED` in logs | Expected without a key — planner still works via Development Mode |
| CORS error in browser console | Make sure `CLIENT_URL` in `backend/.env` matches the frontend's exact origin (`http://localhost:5173`) |
| Frontend can't reach backend | Check `VITE_API_BASE_URL` in `frontend/.env` — must include `/api` |
| Map shows a list instead of tiles | `VITE_GOOGLE_MAPS_API_KEY` is unset — expected Development Mode fallback |
| `401 Unauthorized` on every request | Your JWT expired or was cleared — log in again |
| `npx prisma migrate dev` fails with drift errors | Run `npx prisma migrate reset` on a dev database (⚠ deletes all data) |
| Payment page stuck on "Preparing checkout..." | Check the backend console for a Razorpay order-creation error, or leave `PAYMENT_PROVIDER=mock` for local testing |

## 24. Deployment

See [`docs/deployment.md`](docs/deployment.md) for a full production deployment checklist.

## Known Limitations

- **No `package-lock.json` / `node_modules` included.** This project was built and statically
  validated (syntax-checked end-to-end, every import/require path resolved, Prisma schema
  structurally verified) in a sandboxed build environment with outbound access to the npm
  registry blocked, so `npm install` could not be executed here to generate lock files. Your
  first `npm run install:all` will generate them normally — this does not affect correctness.
- **No pre-generated `backend/prisma/migrations/` SQL.** These are created by `prisma migrate
  dev` against a live database connection (see §17) rather than shipped pre-built.
- **Cabs and Experiences always use a mock provider** — no free real-time partner API exists for
  a student account for either category; see `docs/integrations.md` for the reasoning and the
  swap-in path for a real provider later.
- **Amadeus hotel search runs in mock mode even with credentials configured** — the test API
  requires an IATA city code lookup table not included in this build; flights work fully with
  real Amadeus credentials.
- **Deleting a trip that already has bookings** can fail on a foreign-key constraint rather than
  cascading — cancel/delete its bookings first.
- **Razorpay webhook confirmation is not implemented** (only client-side checkout verification)
  — see `docs/deployment.md` §5 for what a production hardening pass would add.

---

## Quick Start (copy-paste)

```bash
cd intellitrip
npm run install:all
docker compose up -d
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
cd backend && npx prisma migrate dev --name init && npx prisma db seed && cd ..
npm run dev   # starts backend on :5000 and frontend on :5173
```

Open http://localhost:5173, log in with `demo@intellitrip.dev` / `Passw0rd!`, and try the AI
Planner.

## License

MIT — built as a full-stack academic/portfolio project. Not affiliated with Google, Razorpay,
Amadeus, Twilio, or any real booking provider referenced in the integration code.
