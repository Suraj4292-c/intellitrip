# IntelliTrip - Database Schema

PostgreSQL via Prisma ORM. Full schema: `backend/prisma/schema.prisma`. Seed data:
`backend/prisma/seed.js`.

## Entity groups

### Auth & users
- **User** - core account (uuid pk, unique email + mobile, bcrypt `passwordHash`, `role` enum
  TRAVELER/PARTNER/ADMIN, verification flags).
- **OtpVerification** - one row per OTP sent; stores only a bcrypt `codeHash` (never plaintext),
  `expiresAt`, `attempts`, `consumedAt`. Looked up by `(destination, channel, purpose)`.
- **UserPreference** - 1:1 with User; budget style, interests, food/accommodation/activity
  preferences, travel style, favorite destinations - all feed into AI planning context.

### Destinations & places (curated RAG source data)
- **Destination** - a city/region (Goa, Manali, ...) with coordinates, description, best season,
  average daily budget, tags.
- **PlaceCategory** - the 12 categories from the spec (Beaches, Mountains, Adventure, Nature,
  Food, History, Shopping, Family, Photography, Spiritual, Nightlife, Hidden Gems).
- **Place** - belongs to a Destination, has a `type` enum `POPULAR | HIDDEN_GEM`, coordinates,
  `isVerified` flag, optional rating + `ratingSource` (never fabricated - null when unrated).
- **PlaceCategoryOnPlace** - many-to-many join table.

### Trips & AI itinerary
- **Trip** - one planned trip; stores the AI's raw natural-language request, which model
  produced it (`aiModelUsed`, e.g. `gemini-1.5-flash` or `development-mock`), status enum.
- **TripMember** - a named participant on a trip (may or may not have a linked User), used for
  expense splitting.
- **TripDay** - `dayNumber` + `date`, unique per trip.
- **ItineraryItem** - one activity on one day: name, description, coordinates, time, duration,
  estimated cost, category, `type` enum `POPULAR | HIDDEN_GEM | CUSTOM`, optional `placeId` link
  back to the curated Place it came from, optional `weatherNote`.

### Bookings & payments
- **Booking** - category enum FLIGHT/HOTEL/CAB/EXPERIENCE, `provider` string ("mock" |
  "amadeus"), status enum, `metadata` JSON snapshot of the selected search result.
- **BookingItem** - line items under a booking (usually one, extensible to multi-item bookings).
- **Payment** - one row per payment attempt; `provider` ("mock" | "razorpay"), `method` enum
  (UPI is default), `upiApp`, provider order/payment/signature ids, status enum.

### Expenses
- **Expense** - tripId, payer, category enum (Hotel/Food/Transport/Activities/Shopping/Other),
  amount.
- **ExpenseSplit** - one row per participant's share of one expense; `isSettled` boolean toggle.

### Safety & social
- **EmergencyContact** - per-user (optionally per-trip) emergency contacts.
- **Review** - rating + comment on a Place or Destination, always tied to a real `userId` (never
  presented as anonymous/fake).
- **SavedPlace** - user bookmarks, unique `(userId, placeId)`.

## Conventions

- All primary keys are `uuid` (`@default(uuid())`), matching the spec's "use UUIDs where
  appropriate."
- Every model has `createdAt` (`@default(now())`) and, where the row is mutable, `updatedAt`
  (`@updatedAt`).
- Foreign keys use `onDelete: Cascade` where a child row is meaningless without its parent (e.g.
  TripDay -> Trip, ItineraryItem -> TripDay, ExpenseSplit -> Expense).
- Indexes are added on foreign keys and frequently-filtered columns (`email`, `mobile`, `slug`,
  `status`, `type`).
- Uniqueness constraints: `User.email`, `User.mobile`, `Destination.slug`,
  `TripDay(tripId, dayNumber)`, `SavedPlace(userId, placeId)`, `PlaceCategoryOnPlace(placeId,
  categoryId)`.

## Running migrations & seed

```bash
cd backend
npx prisma migrate dev --name init   # creates tables from schema.prisma
npx prisma db seed                   # runs prisma/seed.js
npx prisma studio                    # optional GUI to browse data
```

The seed script is idempotent (`upsert` throughout) - safe to re-run.
