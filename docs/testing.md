# IntelliTrip - Testing Guide

## Backend (Jest + Supertest)

```bash
cd backend
cp .env.example .env        # or export TEST_DATABASE_URL to point at a disposable test DB
npm test
```

Tests run against a real PostgreSQL database (set `TEST_DATABASE_URL`, or the suite falls back
to `DATABASE_URL`) - they are integration tests, not mocked-Prisma unit tests, because the value
of this suite is proving the full request -> service -> Prisma -> Postgres path actually works.
Run `npx prisma migrate deploy` against your test database once before the first run.

Coverage:

| File | What it proves |
|---|---|
| `tests/auth.test.js` | Registration, dev-mode OTP capture + verification (email & mobile), login, JWT-protected `/auth/me`, rejects mismatched passwords / wrong OTP / wrong password |
| `tests/ai.test.js` | `/ai/plan` requires auth, generates a schema-valid multi-day itinerary in Development Mode, persists it, `/ai/replan` actually changes the budget on "make it cheaper", cross-user access is blocked (404, not 403, to avoid leaking existence) |
| `tests/trips.test.js` | Full CRUD, ownership isolation (`GET` a stranger's trip 404s) |
| `tests/expenses.test.js` | Equal split sums exactly to the total, custom split is rejected when it does not sum to the total, summary math (total/remaining budget/by-category) |
| `tests/booking-payment.test.js` | Mock flight search is clearly labelled, booking creation computes `totalAmountInr` correctly from the selected result × quantity, full payment lifecycle (initiate -> mock-complete -> booking flips to CONFIRMED) |

The `tests/helpers/otpCapture.js` helper mocks only the outbound email/SMS *transport* (so tests
never need a real inbox/phone) while exercising the real OTP generation, hashing, and
verification logic in `otpService.js`.

## Frontend (Vitest + Testing Library)

```bash
cd frontend
npm test
```

Coverage:

| File | What it proves |
|---|---|
| `tests/format.test.js` | Currency/date formatting utilities used throughout the UI |
| `tests/PlaceCard.test.jsx` | Hidden Gem vs Popular labelling, free-vs-priced display, save/add-to-trip callbacks fire with the right place |
| `tests/ItineraryDayCard.test.jsx` | Day title/weather/activities render, activity type badges are correct, activity click callback fires |
| `tests/LoginPage.test.jsx` | Form renders, a failed login surfaces the server's error message to the user |

## Manual Testing Checklist

Use this after `npm run dev` on both frontend and backend with a fresh seeded database.

**Auth**
- [ ] Register a new account -> redirected to OTP verification
- [ ] OTP codes appear in the backend console (Development Mode) -> verifying both logs you in
- [ ] Log out, log back in with email, then again with mobile number
- [ ] Visiting `/planner` while logged out redirects to `/login`

**Explore**
- [ ] Search and category filters narrow the place grid
- [ ] Hidden Gem vs Popular badges are visually distinct
- [ ] Saving a place (bookmark icon) persists across a page reload
- [ ] "Add to Trip" against a DRAFT trip actually appends an itinerary item (check Trip Detail)

**AI Planner**
- [ ] Structured form submission shows the animated loading sequence, then a day-by-day itinerary
- [ ] Natural-language mode ("5-day Goa trip with 4 friends under ₹25,000...") produces a
      sensible budget and traveler count
- [ ] Map shows staged marker reveal (start -> destination -> day 1 -> day 2 ...)
- [ ] Every itinerary includes at least one Hidden Gem per day when the destination has any
- [ ] "Make it cheaper" reduces the displayed estimated budget
- [ ] Exporting PDF downloads a file containing the trip title and day-wise plan

**Weather-aware planning**
- [ ] Destination detail page's 5-day forecast renders (Development Mode badge if no API key)

**Bookings & Payment**
- [ ] Flight/Hotel/Cab/Experience search returns results, each clearly labelled Development Mode
      when no live provider is configured
- [ ] Selecting a result creates a PENDING booking
- [ ] Payment page: selecting a UPI app and paying (mock mode) shows "Simulate Success/Failure"
- [ ] Simulated success flips the booking to CONFIRMED and appears in `/bookings`

**Expenses**
- [ ] Adding an expense with an equal split across trip members sums exactly to the total
- [ ] Summary card shows correct remaining budget (turns red/negative if over budget)

**Emergency**
- [ ] National helplines render with tel: links
- [ ] Adding/removing a personal emergency contact works
- [ ] "Find Nearby Services" (with location permission granted) either shows real Places results
      or a clear Development Mode notice

**Admin**
- [ ] Logging in as `admin@intellitrip.dev` exposes `/admin`; a regular traveler is redirected away
- [ ] Overview analytics numbers match what you'd expect from your test data
- [ ] Disabling a user, changing a booking status, and adding a destination all persist

**i18n**
- [ ] Switching language in the navbar changes nav labels, hero text, and form labels
- [ ] AI planner's summary/day titles come back in the selected language when Gemini is configured
