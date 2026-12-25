# IntelliTrip - Viva / Presentation Notes

Plain-English explanations for demonstrating and defending this project.

## What is IntelliTrip?

IntelliTrip is a full-stack web application that plans a personalized, multi-day travel
itinerary for an Indian trip using AI, then lets the user book flights/hotels/cabs, pay via UPI,
track group expenses, and access safety information - all in one platform.

## Problem statement

Planning a trip today means switching between a dozen tabs: blogs for "things to do," a map app,
a weather app, separate booking sites for flights/hotels/cabs, a spreadsheet for splitting costs
with friends, and a search for "hospitals near me" in an emergency. Generic AI chatbots can
suggest an itinerary but can't ground it in real places, can't show it on a map, can't book
anything, and forget your budget the moment you ask a follow-up question.

## Solution

One platform that:
1. Understands a request in plain language or a structured form.
2. Retrieves *real* destination/place/weather data before asking the AI to plan (so it doesn't
   invent places).
3. Produces a structured, day-by-day itinerary validated against a strict schema.
4. Visualizes it on an interactive, animated map.
5. Lets the AI *edit* the plan conversationally ("make it cheaper").
6. Carries that plan through booking, UPI payment, expense splitting, and safety info.

## Architecture, in one sentence per layer

- **Frontend (React + Vite)**: renders pages and talks to the backend only through a REST API -
  it never talks to Gemini, Maps, or payment providers directly.
- **Backend (Node.js + Express)**: the only component with API keys; organized into
  routes -> controllers -> services -> integrations so each external service is isolated.
  **Database (PostgreSQL + Prisma)**: stores everything relationally - users, trips, bookings,
  payments, expenses - with real foreign keys enforcing data integrity.

## Why React?

Component reusability (one `PlaceCard` renders in Explore, Destination Detail, and search
results), a huge ecosystem (React Router, Framer Motion for the map animation), and it's the
most in-demand frontend skill for the team to demonstrate.

## Why Node.js/Express?

Same language (JavaScript) on both client and server reduces context-switching; Express is
minimal and unopinionated, which suited a project that needed many small, independent modules
(one per external integration) rather than a heavy framework's conventions.

## Why PostgreSQL (not MongoDB)?

The data is inherently relational with real integrity constraints: an itinerary item must
belong to exactly one trip day, an expense split must reference a real trip member, a booking's
payment must reference a real booking. Postgres enforces these with foreign keys; a document
database would push that enforcement into application code and risk orphaned/inconsistent data.
Prisma adds compile-time-checked queries and reliable migrations on top.

## Why Gemini?

A free, capable, JSON-mode-friendly LLM (Google AI Studio's free tier) with structured output
support (`responseMimeType: 'application/json'`), which is exactly what's needed to reliably get
back parseable itinerary JSON instead of scraping text out of markdown.

## What is RAG, and why does it matter here?

RAG = **R**etrieval-**A**ugmented **G**eneration. Instead of asking the AI to invent an entire
trip from its training data (which risks made-up place names, wrong coordinates, unrealistic
prices), IntelliTrip first **retrieves** real data from its own PostgreSQL database - the actual
destination, a shortlist of real popular attractions and hidden gems, a live weather forecast -
and only then asks Gemini to **generate** the itinerary *using that retrieved data*. This is why
`retrievalService.js`, `promptService.js`, and `aiService.js` are separate files: retrieval never
touches the AI, and the AI never touches the database directly.

## Why maps?

An itinerary without a map is just a list. Seeing the day's stops plotted geographically (and
animated in on the map as you scroll through days) is what makes a "smart route" claim credible -
you can visually confirm the plan doesn't zigzag across a city.

## How does authentication work?

Passwords are hashed with bcrypt before storage (never stored in plaintext). On login, the
server issues a JSON Web Token (JWT) signed with a server-only secret; the frontend stores it and
sends it as `Authorization: Bearer <token>` on every request. The backend's `requireAuth`
middleware verifies the signature and expiry on each protected request - no server-side session
storage needed (stateless auth).

## How does OTP work?

On registration, the server generates a random 6-digit code, stores only its bcrypt hash (never
the plaintext code) with a 10-minute expiry, and sends the plaintext code via email/SMS. The user
submits the code back; the server re-hashes their input and compares. In Development Mode
(no SMTP/Twilio configured), the code is printed to the server console instead of sent, so the
whole flow is testable without real credentials - but the hashing/expiry/attempt-limiting logic
is identical either way.

## How does booking work?

Each booking category (flight/hotel/cab/experience) has a **provider abstraction** - the
controller doesn't know or care whether it's calling a real API or a simulation; it calls
`provider.search(params)` and gets back a consistently-shaped result. A `Booking` row is created
in `PENDING` status when the user picks a result; it only moves to `CONFIRMED` after a successful
payment. This mirrors how real travel platforms are architected (they're aggregators over many
supplier APIs, not the airline/hotel themselves).

## How does UPI work?

Razorpay's Standard Checkout is used as the payment gateway - it natively handles UPI, including
redirecting to whichever UPI app (Google Pay, PhonePe, Paytm, etc.) the user has installed,
without IntelliTrip needing to build app-specific deep links itself. The backend creates an
"order," the frontend opens Razorpay's checkout widget, and after payment the backend
cryptographically verifies the returned signature (HMAC-SHA256 with the secret key) before
marking the booking confirmed - so a client-side response alone is never trusted.

## How do hidden gems work?

Every `Place` in the database has a `type`: `POPULAR` or `HIDDEN_GEM`, set by curation (see
`prisma/seed.js`), not by the AI guessing. The AI is explicitly instructed to only use places
from this retrieved list (or clearly mark anything else as `custom`), and the frontend always
renders a visible "Hidden Gem" or "Popular" badge - so the distinction is a real, checkable
database fact, not a stylistic label the AI made up.

## How does multilingual support work?

The frontend uses `react-i18next` with three JSON resource files (`en`, `hi`, `mr`) - UI strings
are never hardcoded in components, they're looked up by key (`t('hero.title')`). The selected
language is also passed to the backend on AI requests, and the Gemini prompt explicitly asks for
free-text fields (titles, descriptions) in that language while keeping JSON keys in English, so
the itinerary stays machine-readable while being human-readable in the user's language.

## What's simulated vs real, and why that's the right call for this project

Every "Development Mode" feature (AI fallback, mock weather, mock OTP delivery, mock bookings,
mock payments) exists because the underlying real service either costs money, requires business
verification, or requires credentials the grader may not have. Each one is clearly labelled in
the UI and API responses (`provider: 'mock'`, a "Development Mode" badge) precisely so nothing
simulated is ever mistaken for real - and every one of them sits behind the *same interface* a
real provider would use, so adding real credentials to `.env` is the only step needed to go live.
