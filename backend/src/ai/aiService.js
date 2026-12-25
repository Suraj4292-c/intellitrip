/**
 * aiService - the top-level "AI understands user -> RAG retrieves context ->
 * Gemini generates -> Zod validates -> structured itinerary" pipeline
 * described in the project spec. Also handles persisting the result into
 * Trip/TripDay/ItineraryItem and the natural-language re-planning flow.
 */
const gemini = require('../integrations/geminiProvider');
const ragService = require('../rag/ragService');
const { ItinerarySchema } = require('./schemas');
const prisma = require('../utils/prisma');
const logger = require('../utils/logger');

/** Parses a loose natural-language request into structured fields where possible.
 * This is intentionally lightweight (regex/heuristics) - Gemini itself does the
 * heavy lifting of "understanding" the request once we hand it the raw text
 * alongside the structured fields; this just helps pre-fill obvious gaps
 * (e.g. budget-per-person, traveler count) for the retrieval step. */
function extractHintsFromText(text = '') {
  const hints = {};
  const budgetMatch = text.match(/(?:under|below|around)?\s*₹?\s*([\d,]{3,})\s*(?:per person|pp)?/i);
  if (budgetMatch) hints.budgetInr = parseInt(budgetMatch[1].replace(/,/g, ''), 10);
  const travelersMatch = text.match(/(\d+)\s*(friends|people|travelers|travellers|persons|pax)/i);
  if (travelersMatch) hints.travelers = parseInt(travelersMatch[1], 10) + (/friends/i.test(travelersMatch[2]) ? 1 : 0);
  const daysMatch = text.match(/(\d+)\s*-?\s*day/i);
  if (daysMatch) hints.days = parseInt(daysMatch[1], 10);
  return hints;
}

async function generateItinerary(userRequest) {
  if (userRequest.naturalLanguageRequest) {
    const hints = extractHintsFromText(userRequest.naturalLanguageRequest);
    if (hints.budgetInr && !userRequest.budgetInr) userRequest.budgetInr = hints.budgetInr;
    if (hints.travelers && userRequest.travelers === 1) userRequest.travelers = hints.travelers;
  }

  const { context, systemPrompt, userPrompt } = await ragService.prepareForPlanning(userRequest);

  let raw;
  let usedFallback = false;
  try {
    raw = await gemini.generateJson({ systemPrompt, userPrompt });
  } catch (err) {
    logger.warn(`Gemini itinerary generation unavailable (${err.message}) — using development-mode fallback.`);
    raw = gemini.buildDevItinerary({ userRequest, context });
    usedFallback = true;
  }

  if (!usedFallback) raw.aiProvider = raw.aiProvider || 'gemini';

  const parsed = ItinerarySchema.safeParse(raw);
  if (!parsed.success) {
    logger.warn('AI output failed schema validation, falling back to development-mode generator.', parsed.error.message);
    const fallback = gemini.buildDevItinerary({ userRequest, context });
    const fallbackParsed = ItinerarySchema.parse(fallback); // must always be valid
    return { itinerary: fallbackParsed, context, usedFallback: true };
  }

  return { itinerary: parsed.data, context, usedFallback };
}

async function replanItinerary({ currentItinerary, instruction, language, destinationQuery }) {
  const { context, systemPrompt, userPrompt } = await ragService.prepareForReplan({
    instruction,
    currentItinerary,
    destinationQuery,
    language,
  });

  let raw;
  let usedFallback = false;
  try {
    raw = await gemini.generateJson({ systemPrompt, userPrompt });
  } catch (err) {
    logger.warn(`Gemini re-planning unavailable (${err.message}) — using development-mode rule-based fallback.`);
    raw = gemini.buildDevReplan({ instruction, currentItinerary, context });
    usedFallback = true;
  }

  const parsed = ItinerarySchema.safeParse(raw);
  if (!parsed.success) {
    const fallback = gemini.buildDevReplan({ instruction, currentItinerary, context });
    return { itinerary: ItinerarySchema.parse(fallback), usedFallback: true };
  }
  return { itinerary: parsed.data, usedFallback };
}

/** Persists a validated itinerary into Trip / TripDay / ItineraryItem. */
async function persistItinerary({ userId, itinerary, userRequest, destinationId }) {
  const trip = await prisma.trip.create({
    data: {
      userId,
      destinationId: destinationId || null,
      title: itinerary.tripTitle,
      summary: itinerary.summary,
      startLocation: itinerary.startLocation || userRequest.startLocation || null,
      startDate: new Date(userRequest.startDate),
      endDate: new Date(userRequest.endDate),
      travelers: itinerary.travelers,
      budgetInr: userRequest.budgetInr || null,
      estimatedBudgetInr: itinerary.estimatedBudget,
      tripType: userRequest.tripType || null,
      interests: userRequest.interests || [],
      status: 'PLANNED',
      aiRawRequest: userRequest.naturalLanguageRequest || null,
      aiModelUsed: itinerary.aiProvider || 'gemini',
      isAiGenerated: true,
      days: {
        create: itinerary.days.map((day) => ({
          dayNumber: day.day,
          date: new Date(day.date || userRequest.startDate),
          title: day.title,
          notes: day.weatherSummary || null,
          items: {
            create: day.activities.map((a, idx) => ({
              orderIndex: idx,
              name: a.name,
              description: a.description,
              location: a.location,
              latitude: a.latitude,
              longitude: a.longitude,
              startTime: a.startTime,
              duration: a.duration,
              estimatedCostInr: Math.round(a.estimatedCost || 0),
              category: a.category,
              type: a.type === 'hidden_gem' ? 'HIDDEN_GEM' : a.type === 'custom' ? 'CUSTOM' : 'POPULAR',
              weatherNote: a.weatherNote || null,
              placeId: a.placeId || null,
            })),
          },
        })),
      },
    },
    include: { days: { include: { items: true } } },
  });
  return trip;
}

/** Overwrites an existing trip's days/items with a re-planned itinerary. */
async function persistReplan({ tripId, itinerary }) {
  await prisma.tripDay.deleteMany({ where: { tripId } }); // cascades to items

  await prisma.trip.update({
    where: { id: tripId },
    data: {
      title: itinerary.tripTitle,
      summary: itinerary.summary,
      estimatedBudgetInr: itinerary.estimatedBudget,
      days: {
        create: itinerary.days.map((day) => ({
          dayNumber: day.day,
          date: new Date(day.date || Date.now()),
          title: day.title,
          notes: day.weatherSummary || null,
          items: {
            create: day.activities.map((a, idx) => ({
              orderIndex: idx,
              name: a.name,
              description: a.description,
              location: a.location,
              latitude: a.latitude,
              longitude: a.longitude,
              startTime: a.startTime,
              duration: a.duration,
              estimatedCostInr: Math.round(a.estimatedCost || 0),
              category: a.category,
              type: a.type === 'hidden_gem' ? 'HIDDEN_GEM' : a.type === 'custom' ? 'CUSTOM' : 'POPULAR',
              weatherNote: a.weatherNote || null,
              placeId: a.placeId || null,
            })),
          },
        })),
      },
    },
  });

  return prisma.trip.findUnique({ where: { id: tripId }, include: { days: { include: { items: true } } } });
}

module.exports = { generateItinerary, replanItinerary, persistItinerary, persistReplan };
