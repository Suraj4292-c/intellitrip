# IntelliTrip - API Documentation

Base URL: `http://localhost:5000/api` (development).

All responses use the envelope `{ success: boolean, message?: string, data?: any, details?: any }`.
Authenticated routes require `Authorization: Bearer <JWT>`, obtained from `/auth/login` or
`/auth/verify-otp`. Validation errors return `400` with `details: [{ path, message }]`.

## Auth — `/api/auth`

| Method | Path | Auth | Body | Notes |
|---|---|---|---|---|
| POST | `/register` | - | fullName, email, mobile, password, confirmPassword | Creates user, auto-sends email + mobile OTP |
| POST | `/send-email-otp` | - | email, purpose? | Development Mode: OTP logged server-side |
| POST | `/send-mobile-otp` | - | mobile, purpose? | Development Mode: OTP logged server-side |
| POST | `/verify-otp` | - | destination, channel (EMAIL\|MOBILE), code, purpose? | Marks verified; returns accessToken once found |
| POST | `/login` | - | identifier (email or mobile), password | Returns `{ user, accessToken, refreshToken }` |
| POST | `/logout` | JWT | - | Stateless - client discards token |
| GET | `/me` | JWT | - | Current user + preferences |

## Users — `/api/users`

| Method | Path | Auth | Notes |
|---|---|---|---|
| GET | `/profile` | JWT | |
| PUT | `/profile` | JWT | fullName, language, profilePhotoUrl |
| PUT | `/preferences` | JWT | budgetStyle, interests[], foodPreferences[], accommodationPrefs[], activityPrefs[], travelStyle |

## Destinations & Places — `/api/destinations`, `/api/places`

| Method | Path | Auth | Notes |
|---|---|---|---|
| GET | `/destinations` | - | `?search=&featured=true&tag=&page=&limit=` |
| GET | `/destinations/categories` | - | 12 place categories |
| GET | `/destinations/:slug` | - | Destination + places + recent reviews |
| GET | `/places` | - | `?destinationId=&category=&type=POPULAR\|HIDDEN_GEM&search=&page=&limit=` |
| GET | `/places/:id` | - | Place + reviews |
| POST | `/places/save` | JWT | `{ placeId }` |
| DELETE | `/places/save/:placeId` | JWT | |
| GET | `/places/saved` | JWT | current user's bookmarks |

## AI Planner — `/api/ai`

| Method | Path | Auth | Body |
|---|---|---|---|
| POST | `/plan` | JWT | destination, startLocation?, startDate, endDate, travelers, budgetInr?, tripType?, interests[], foodPreferences[], accommodationPreferences[], activityPreferences[], travelStyle?, naturalLanguageRequest?, language, saveTrip |
| POST | `/replan` | JWT | tripId, instruction, language |

Response `data`: `{ itinerary, tripId, usedFallback, route, startCoords, destinationCoords }`.
`usedFallback: true` means Gemini was unavailable and the deterministic Development Mode
generator produced the itinerary from the same curated context.

## Weather — `/api/weather`

| Method | Path | Auth |
|---|---|---|
| GET | `/current?lat=&lng=` | - |
| GET | `/forecast?lat=&lng=&days=5` | - |
| GET | `/destination/:slug` | - |

## Trips — `/api/trips`

| Method | Path | Auth | Notes |
|---|---|---|---|
| POST | `/` | JWT | Create a manual (non-AI) trip |
| GET | `/` | JWT | `?status=` |
| GET | `/:id` | JWT | Trip + serialized itinerary |
| PUT | `/:id` | JWT | Partial update |
| DELETE | `/:id` | JWT | |
| POST | `/:id/members` | JWT | `{ name, email? }` |
| POST | `/:id/places` | JWT | `{ placeId, dayNumber? }` - quick-add a curated place |
| GET | `/:id/export/pdf` | JWT | Streams a PDF itinerary |

## Bookings — `/api/bookings`

| Method | Path | Auth | Notes |
|---|---|---|---|
| POST | `/search` | JWT | `{ category: FLIGHT\|HOTEL\|CAB\|EXPERIENCE, ...category-specific params }` |
| POST | `/` | JWT | `{ tripId?, category, provider, selectedResult, quantity }` -> creates a PENDING booking |
| GET | `/` | JWT | `?tripId=&status=` |
| GET | `/:id` | JWT | |
| POST | `/:id/cancel` | JWT | |

## Payments — `/api/payments`

| Method | Path | Auth | Notes |
|---|---|---|---|
| POST | `/initiate` | JWT | `{ bookingId, method, upiApp? }` -> creates a Razorpay order (or a mock order in dev) |
| POST | `/verify` | JWT | Verifies a Razorpay checkout signature, confirms the booking |
| POST | `/mock-complete` | JWT | Development Mode only - simulates success/failure |
| GET | `/` | JWT | Payment history |

## Expenses — `/api/expenses`

| Method | Path | Auth | Notes |
|---|---|---|---|
| POST | `/` | JWT | `{ tripId, category, title, amountInr, splitType: EQUAL\|CUSTOM, splitMemberIds? / customSplits? }` |
| GET | `/trip/:tripId` | JWT | |
| GET | `/trip/:tripId/summary` | JWT | total, by-category, per-person, remaining budget |
| PATCH | `/splits/:splitId` | JWT | `{ isSettled }` |
| DELETE | `/:id` | JWT | |

## Emergency — `/api/emergency`

| Method | Path | Auth | Notes |
|---|---|---|---|
| GET | `/contacts` | JWT | + national helplines |
| POST | `/contacts` | JWT | |
| DELETE | `/contacts/:id` | JWT | |
| GET | `/nearby?lat=&lng=` | JWT | Hospitals/police via Google Places (Development Mode: helplines only) |

## Admin — `/api/admin` (requires role `ADMIN`)

| Method | Path |
|---|---|
| GET | `/analytics` |
| GET | `/users`, PATCH `/users/:id` |
| GET | `/trips` |
| GET | `/bookings`, PATCH `/bookings/:id/status` |
| POST | `/destinations`, DELETE `/destinations/:id` |
| POST | `/places`, DELETE `/places/:id` |

## Health check

`GET /health` — returns which integrations are running in Development Mode, useful for a quick
"what's configured" check without reading `.env`.
