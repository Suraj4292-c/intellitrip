# IntelliTrip - AI + RAG Pipeline

## Why RAG, not "one giant prompt"

Asking an LLM to invent an entire Indian trip itinerary from nothing reliably produces
hallucinated place names, made-up coordinates, and unrealistic prices. IntelliTrip instead
**retrieves real data first** (curated destinations/places from PostgreSQL, live weather, real
route distance) and hands that as grounded context to Gemini, which only has to *organize and
narrate* real facts rather than invent them. This is Retrieval-Augmented Generation.

## Pipeline (matches the spec diagram exactly)

```
USER REQUEST  (structured form fields + optional free-text description)
     |
     v
BACKEND  POST /api/ai/plan  (aiController.plan)
     |
     v
QUERY UNDERSTANDING       aiService.extractHintsFromText()
                           - lightweight regex/heuristics pull budget-per-person,
                             traveler count, trip length out of natural language
                           - Gemini itself also reads the raw text in the prompt
     |
     v
RETRIEVE RELEVANT CONTEXT  retrievalService.buildRetrievalContext()
     |                      - findDestination(): fuzzy-match the Destination row,
     |                        or geocode via Google Maps if not in our curated set
     |                      - retrievePlaces(): Popular + Hidden Gem places filtered
     |                        by the traveler's interests
     |                      - retrieveWeather(): OpenWeather forecast for the trip dates
     |                      - getDirections(): route from startLocation to destination
     v
CONTEXT OBJECT              { destinationName, coords, popularPlaces[], hiddenGems[],
                               weather[], avgDailyBudgetInr, route }
     |
     v
PROMPT ASSEMBLY             promptService.buildSystemPrompt() + buildPlanningUserPrompt()
                             - system prompt: role, grounding rules, weather-awareness rule,
                               output language, strict JSON contract
                             - user prompt: the user's request + the full CONTEXT object
     |
     v
GEMINI                      geminiProvider.generateJson()
                             - @google/generative-ai, responseMimeType: 'application/json'
                             - 25s timeout, one retry on transient failure
                             - falls back to geminiDevFallback.buildDevItinerary() if no
                               GEMINI_API_KEY or the call ultimately fails
     |
     v
STRUCTURED JSON              raw model output (or dev-fallback output)
     |
     v
ZOD VALIDATION                ai/schemas.js -> ItinerarySchema.safeParse()
                               - if invalid, we do NOT retry-prompt the model; we fall back
                                 to the deterministic generator (which is schema-guaranteed)
                                 so the user always gets a valid itinerary
     |
     v
FINAL ITINERARY               persisted to Trip/TripDay/ItineraryItem via Prisma,
                               returned to the frontend, rendered + animated on the map
```

## Module responsibilities (why they're separate files)

- **retrievalService.js** - only touches the database and other integrations (Maps, Weather).
  Never calls Gemini. Fully unit-testable without any AI key.
- **promptService.js** - pure string templating. Change prompt wording here without touching
  retrieval or validation logic.
- **ragService.js** - thin glue: calls retrievalService then promptService, for both the initial
  planning request and the re-planning request.
- **aiService.js** - the orchestrator: calls ragService, calls geminiProvider, validates with
  Zod, decides on fallback, and persists to the database. This is the only file that knows about
  Prisma *and* Gemini *and* validation together.
- **ai/schemas.js** - the single source of truth for "what does a valid itinerary look like,"
  shared by both the real Gemini path and the Development Mode fallback path.

## Development Mode fallback (`integrations/geminiDevFallback.js`)

When `GEMINI_API_KEY` is unset, or a live call times out / fails twice / returns invalid JSON,
`buildDevItinerary()` deterministically assembles a real itinerary **from the same retrieved
context** using straightforward scheduling rules (distribute popular places across days, ensure
at least one hidden gem per day, flag rainy-day activities). It is not a canned response - two
different searches produce different itineraries because they retrieve different places. Every
itinerary produced this way carries `aiProvider: 'development-mock'`, which the frontend renders
as a visible "Development Mode" badge. `buildDevReplan()` similarly applies rule-based
transformations (cheaper, luxury, remove shopping, add adventure, add hidden gems, family
friendly, add local food, rain-aware notes) so the "AI re-planning" commands from the spec all
work with zero API key.

## Re-planning ("Make it cheaper", "Add adventure", ...)

`POST /api/ai/replan` re-serializes the trip's current DB state back into the itinerary JSON
shape, sends it to Gemini alongside the natural-language instruction with an explicit prompt
rule ("apply ONLY the requested change... do not regenerate the whole trip"), validates the
result, and overwrites the trip's days/items. The Development Mode fallback applies the same
instruction via keyword-matched rules on the existing itinerary object, so both paths are
genuinely incremental edits, not full regenerations.

## Language support in AI output

The `language` field (`en`/`hi`/`mr`) is included in the system prompt: "Respond in <language>
for all free-text fields... while keeping JSON keys in English." This keeps the itinerary
machine-parseable (map markers, costs, coordinates) while the human-readable text matches the
user's selected language.
