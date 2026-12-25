# IntelliTrip - Third-Party Integrations

Every integration below lives in `backend/src/integrations/` (or `backend/src/providers/` for
booking categories) and follows the same pattern: a real client, a Development Mode fallback
behind the identical function signature, a timeout, and error handling that degrades gracefully
instead of crashing the request.

| # | Service | File | Real provider | Free/dev tier | Development Mode fallback |
|---|---|---|---|---|---|
| 1 | AI itinerary generation | `geminiProvider.js` + `geminiDevFallback.js` | Google Gemini (`@google/generative-ai`) | Yes - Google AI Studio free tier | Deterministic itinerary built from the same retrieved DB context |
| 2 | Maps / Geocoding / Directions | `mapsProvider.js` | Google Maps Platform (Geocoding, Places, Directions APIs) | $200/mo free credit | Haversine straight-line distance estimate; place list still shown without a live map tile |
| 3 | Places search | `mapsProvider.js` (`searchPlaces`) | Google Places API | included above | Empty result set, clearly flagged `provider: 'mock'` |
| 4 | Weather | `weatherProvider.js` | OpenWeather Current + 5-day/3-hour Forecast | Yes - 1,000 calls/day free | Seasonal simulated forecast derived from latitude, tagged `provider: 'mock'` |
| 5 | Email OTP | `emailProvider.js` | SMTP via Nodemailer (Gmail App Password / SendGrid / Mailtrap) | Yes | OTP logged to server console instead of emailed |
| 6 | SMS/Mobile OTP | `smsProvider.js` | Twilio | Yes - trial credit | OTP logged to server console instead of texted |
| 7 | Flight search | `providers/flightProvider.js` | Amadeus for Developers - Flight Offers Search (test env) | Yes - free self-service | Simulated fare list across 4-5 airlines with realistic pricing |
| 8 | Hotel search | `providers/hotelProvider.js` | Amadeus Hotel Search (test env) | Yes | Simulated hotel list with star ratings and per-night pricing |
| 9 | Cab/local transport | `providers/cabProvider.js` | *(no free real-time partner API exists for students - see note below)* | - | Always-on simulated fare estimate using real driving-distance from Google Directions when available |
| 10 | Tourist experiences | `providers/experienceProvider.js` | Curated `Place` data + simulated pricing layer | - | Same - built from real curated places, simulated price/availability |
| 11 | Payment / UPI | `paymentProvider.js` | Razorpay (Standard Checkout - natively supports UPI incl. GPay/PhonePe/Paytm app redirection, cards, netbanking) | Yes - test mode keys work immediately | Simulated order + simulated success/failure outcome, never presented as a real transaction |

### Note on cabs & experiences

Real-time cab booking (Uber/Ola) and OTA-style experience booking (GetYourGuide/Viator) both
require an approved commercial/partner account - there is no self-serve free developer tier
suitable for a student project. Per the project rules ("if a commercial booking API cannot
legally/technically provide direct booking through a student account: implement the provider
abstraction and development provider"), these two categories always run through
`MockCabProvider`/`MockExperienceProvider`. Both are still real, non-trivial code: cab pricing is
computed from an actual Google Directions distance when a Maps key is configured, and experience
listings are drawn from the same curated `Place` table used everywhere else - only the final
price/availability numbers are simulated. Swapping in a real partner API later means implementing
`search()`/`book()` in those two files only; nothing else in the codebase would need to change.

## API keys - where to get them

| Variable | Where to obtain | Required? |
|---|---|---|
| `GEMINI_API_KEY` | https://aistudio.google.com/app/apikey | Optional (Development Mode without it) |
| `GOOGLE_MAPS_API_KEY` / `VITE_GOOGLE_MAPS_API_KEY` | https://console.cloud.google.com/ - enable **Maps JavaScript API, Places API, Geocoding API, Directions API** | Optional |
| `OPENWEATHER_API_KEY` | https://openweathermap.org/api | Optional |
| `SMTP_HOST/PORT/USER/PASS` | Any SMTP provider - Gmail App Password, SendGrid, Mailtrap sandbox | Optional |
| `SMS_ACCOUNT_SID` / `SMS_AUTH_TOKEN` / `SMS_FROM_NUMBER` | https://www.twilio.com/try-twilio | Optional |
| `AMADEUS_CLIENT_ID` / `AMADEUS_CLIENT_SECRET` | https://developers.amadeus.com/ - "Self-Service" test API | Optional |
| `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` | https://dashboard.razorpay.com/ (test mode keys, no business verification needed) | Optional |

None of these are required to run the application - every feature works in Development Mode
with zero keys configured. See the README's "Environment Variables" section for the full list
including which `.env` file each variable belongs in.
