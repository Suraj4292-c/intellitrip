const aiService = require('../ai/aiService');
const prisma = require('../utils/prisma');
const ApiError = require('../utils/ApiError');
const { serializeTripToItinerary } = require('../utils/tripSerializer');

/**
 * POST /api/ai/plan
 * Full RAG pipeline: query understanding -> retrieval -> Gemini -> Zod
 * validation -> (optionally) persisted as a Trip.
 */
async function plan(req, res) {
  const userRequest = req.body;
  const { itinerary, context, usedFallback } = await aiService.generateItinerary(userRequest);

  let trip = null;
  if (userRequest.saveTrip) {
    const { findDestination } = require('../rag/retrievalService');
    const { destination } = await findDestination(userRequest.destination);
    trip = await aiService.persistItinerary({
      userId: req.user.id,
      itinerary,
      userRequest,
      destinationId: destination?.id || null,
    });
  }

  res.json({
    success: true,
    message: usedFallback
      ? 'Itinerary generated in DEVELOPMENT MODE (no GEMINI_API_KEY configured or the AI call failed) using curated destination data.'
      : 'Itinerary generated successfully',
    data: {
      itinerary: trip ? serializeTripToItinerary(trip) : itinerary,
      tripId: trip?.id || null,
      usedFallback,
      route: context.route,
      startCoords: context.startCoords,
      destinationCoords: context.coords,
    },
  });
}

/**
 * POST /api/ai/replan
 * Applies a natural-language modification command to an existing trip.
 */
async function replan(req, res) {
  const { tripId, instruction, language } = req.body;

  const trip = await prisma.trip.findFirst({
    where: { id: tripId, userId: req.user.id },
    include: { days: { include: { items: true } }, destination: true },
  });
  if (!trip) throw ApiError.notFound('Trip not found');

  const currentItinerary = serializeTripToItinerary(trip);
  const { itinerary, usedFallback } = await aiService.replanItinerary({
    currentItinerary,
    instruction,
    language,
    destinationQuery: trip.destination?.name || trip.title,
  });

  const updatedTrip = await aiService.persistReplan({ tripId: trip.id, itinerary });

  res.json({
    success: true,
    message: usedFallback
      ? 'Trip updated in DEVELOPMENT MODE using rule-based re-planning (no GEMINI_API_KEY configured or the AI call failed).'
      : `Trip updated: "${instruction}"`,
    data: { itinerary: serializeTripToItinerary(updatedTrip), usedFallback },
  });
}

module.exports = { plan, replan };
