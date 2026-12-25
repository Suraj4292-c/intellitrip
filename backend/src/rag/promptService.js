/**
 * promptService - turns (user request + retrieved context) into the actual
 * prompt strings sent to Gemini. Kept separate from retrievalService and
 * aiService so prompt wording can be iterated on independently.
 */

const LANGUAGE_NAMES = { en: 'English', hi: 'Hindi (Devanagari script)', mr: 'Marathi (Devanagari script)' };

const OUTPUT_CONTRACT = `
Return ONLY valid JSON (no markdown, no commentary) matching exactly this shape:
{
  "tripTitle": string,
  "summary": string,
  "destination": string,
  "startLocation": string | null,
  "estimatedBudget": number,
  "currency": "INR",
  "travelers": number,
  "days": [
    {
      "day": number,
      "date": string,
      "title": string,
      "weatherSummary": string | null,
      "activities": [
        {
          "name": string,
          "description": string,
          "location": string,
          "latitude": number | null,
          "longitude": number | null,
          "startTime": string,
          "duration": string,
          "estimatedCost": number,
          "category": string,
          "type": "popular" | "hidden_gem" | "custom",
          "placeId": string | null,
          "weatherNote": string | null
        }
      ]
    }
  ]
}
`;

function buildSystemPrompt(language = 'en') {
  return `You are IntelliTrip's travel planning engine, an expert Indian travel planner.
You MUST ground every recommendation in the CONTEXT block you are given (real destination
data, real places, real weather) - do not invent places that are not either in the CONTEXT
or clearly marked as your own well-reasoned general suggestion using type "custom".
Prefer places explicitly listed under "hiddenGems" when the user asks for hidden/lesser-known
spots, and label them type "hidden_gem". Only label a place "popular" if it is a well-known
mainstream attraction. Use the provided weather forecast to avoid recommending outdoor
activities on days with rain, and note this in "weatherNote"/"weatherSummary" when relevant.
Respect the traveler's budget, interests, food/accommodation/activity preferences, and travel
style. Keep numbers realistic for Indian domestic travel in INR.
Respond in ${LANGUAGE_NAMES[language] || 'English'} for all free-text fields (titles,
descriptions, summaries) while keeping JSON keys in English exactly as specified.
${OUTPUT_CONTRACT}`;
}

function buildPlanningUserPrompt({ userRequest, context }) {
  return `USER REQUEST:
${JSON.stringify(userRequest, null, 2)}

CONTEXT (grounded data retrieved from IntelliTrip's database - use this, do not hallucinate beyond it):
${JSON.stringify(
  {
    destinationName: context.destinationName,
    destinationDescription: context.destinationDescription,
    isCuratedDestination: context.isCurated,
    coordinates: context.coords,
    routeFromStart: context.route,
    averageDailyBudgetInr: context.avgDailyBudgetInr,
    bestSeason: context.bestSeason,
    popularPlaces: context.popularPlaces,
    hiddenGems: context.hiddenGems,
    weatherForecast: context.weather,
  },
  null,
  2
)}

Build a full day-by-day itinerary covering the entire trip date range. Distribute the
popularPlaces and hiddenGems sensibly across days by geography, include at least one
hiddenGems entry per day when available, and set realistic startTime/duration per activity.
Populate latitude/longitude from the matching place in CONTEXT whenever you reference it.`;
}

function buildReplanUserPrompt({ instruction, currentItinerary, context }) {
  return `CURRENT ITINERARY (JSON):
${JSON.stringify(currentItinerary, null, 2)}

USER'S CHANGE REQUEST:
"${instruction}"

ADDITIONAL CONTEXT you may draw on for replacements/additions:
${JSON.stringify(
  {
    popularPlaces: context.popularPlaces,
    hiddenGems: context.hiddenGems,
    weatherForecast: context.weather,
  },
  null,
  2
)}

Apply ONLY the requested change to the itinerary. Keep everything else (days, activities,
order, wording) exactly as it was unless the instruction requires touching it. For example
"make it cheaper" should reduce estimatedCost values and possibly swap a paid activity for a
free hidden gem, not regenerate the whole trip. Return the FULL updated itinerary JSON in the
same shape as the input.`;
}

module.exports = { buildSystemPrompt, buildPlanningUserPrompt, buildReplanUserPrompt };
