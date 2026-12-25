# IntelliTrip - Architecture

## 1. Overview

IntelliTrip is a monorepo with three deployable pieces:

```
intellitrip/
├── frontend/   React 18 + Vite SPA (Tailwind CSS, Framer Motion, React Router)
├── backend/    Node.js + Express REST API (Prisma ORM -> PostgreSQL)
└── database/   docker-compose init scripts / notes (Prisma owns the schema)
```

The frontend talks to the backend exclusively over a versioned REST API under `/api/*`. The
backend is the only component that talks to third-party services (Gemini, Google Maps,
OpenWeather, email/SMS, booking providers, payment gateway) — API keys never reach the browser
except the two that Google/Razorpay require client-side (Maps JS key, Razorpay publishable key),
both of which are safe to expose and are restricted server-side (HTTP referrer / domain).

## 2. Backend layering

```
routes/        thin Express routers - map HTTP verb+path to a controller function
controllers/    parse req -> call services -> shape the HTTP response
services/       business logic, orchestration, Prisma calls
validators/     Zod schemas used by the `validate` middleware
integrations/   one file per external API (Gemini, Maps, Weather, Email, SMS, Payment, Amadeus)
providers/      booking-provider abstraction (Flight/Hotel/Cab/Experience), each picks a
                real or mock implementation based on env config
ai/ + rag/      the AI planning pipeline (see ai-rag.md)
middleware/     auth (JWT), validation, rate limiting, error handling
utils/          prisma client singleton, logger, ApiError, OTP helpers, PDF generator
```

This is a classic layered/service architecture (not a framework-imposed MVC) chosen because it
keeps every external integration behind a single-purpose module that is trivial to unit-test or
swap out - which matters a lot here since almost every module has a "real vs
development-mode-mock" branch.

## 3. Frontend layering

```
pages/          route-level components (one per URL)
components/     reusable presentational + composite components
layouts/        MainLayout (public/traveler shell) and AdminLayout (sidebar shell)
context/        AuthContext (JWT session), ToastContext (notifications)
services/       one file per backend resource, thin wrappers around a shared axios instance
hooks/, utils/  formatting helpers, misc hooks
i18n/           react-i18next configuration + en/hi/mr resource files
```

Routing uses `react-router-dom` v6 with a single `App.jsx` route tree, code-split with
`React.lazy` per page so the initial bundle stays small.

## 4. Request flow example: AI trip planning

```
Browser (PlannerPage)
  -> POST /api/ai/plan  (JWT in Authorization header)
Express (aiRoutes -> aiController.plan)
  -> aiService.generateItinerary(userRequest)
       -> ragService.prepareForPlanning()
            -> retrievalService.buildRetrievalContext()   [reads Destination/Place/weather]
            -> promptService.buildSystemPrompt/buildPlanningUserPrompt()
       -> geminiProvider.generateJson()  [or geminiDevFallback if no API key / call fails]
       -> ItinerarySchema.safeParse()    [Zod validation - reject bad output, fall back]
  -> aiService.persistItinerary()  [writes Trip/TripDay/ItineraryItem via Prisma]
  <- JSON { itinerary, tripId, usedFallback, route, coords }
Browser renders itinerary cards + animates the map from the returned data
```

## 5. Why this stack

- **React + Vite**: fast dev server, small production bundles, the team already knows React.
- **Node/Express**: same language across the stack, huge middleware ecosystem, simple to reason
  about for a project of this size compared to a heavier framework.
- **PostgreSQL + Prisma**: the domain is deeply relational (users -> trips -> days -> items,
  bookings -> payments, expenses -> splits) with real foreign keys and constraints that matter
  (e.g. a trip day must belong to exactly one trip). MongoDB would fight this data shape;
  Postgres embraces it. Prisma gives type-safe queries and first-class migrations.
- **Gemini + a real RAG pipeline**: grounding the model in curated destination/place/weather
  data (rather than one giant prompt) measurably reduces hallucinated places and keeps output
  budget-realistic.
- **Zod everywhere**: the same validation library guards both inbound HTTP request bodies and
  outbound AI-generated JSON, so "trust nothing external" is enforced consistently.

## 6. Development Mode

Every external integration has two implementations behind the same interface: a real one and a
clearly-labelled mock. If an API key is missing, the app does not crash - it degrades to
Development Mode for that one feature only, and the UI displays a "Development Mode" badge
wherever simulated data is shown (AI itinerary, weather, booking search results, payments).
See `docs/integrations.md` for the full list.
