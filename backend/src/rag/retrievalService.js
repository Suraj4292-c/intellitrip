/**
 * retrievalService - the "Retrieve" half of RAG.
 *
 * Pulls the concrete, grounded context the LLM needs to avoid hallucinating:
 *   - the matching curated Destination row (fuzzy name match)
 *   - a shortlist of real Places (popular + hidden gems) filtered by the
 *     traveller's interests/category preferences
 *   - a live/mock weather forecast for the trip dates
 *   - simple derived facts (trip length, per-day budget) the prompt can lean on
 *
 * Nothing here calls Gemini - this module's only job is assembling grounded,
 * database-backed context.
 */
const prisma = require('../utils/prisma');
const weatherProvider = require('../integrations/weatherProvider');
const mapsProvider = require('../integrations/mapsProvider');
const logger = require('../utils/logger');

/** Finds the best-matching destination row for free-text input like "Goa" or "goa, india". */
async function findDestination(destinationQuery) {
  const q = destinationQuery.trim();
  let destination = await prisma.destination.findFirst({
    where: {
      OR: [
        { name: { equals: q, mode: 'insensitive' } },
        { slug: { equals: q.toLowerCase().replace(/\s+/g, '-') } },
        { name: { contains: q, mode: 'insensitive' } },
      ],
    },
  });

  if (!destination) {
    // Not in our curated set yet - try to geocode it so the AI still gets
    // real coordinates instead of guessing.
    const geo = await mapsProvider.geocode(q);
    return {
      destination: null,
      geocoded: geo,
      isCurated: false,
    };
  }
  return { destination, geocoded: null, isCurated: true };
}

/** Retrieves candidate places for a destination, split into popular vs hidden gems, filtered by interests. */
async function retrievePlaces(destinationId, interests = [], limit = 24) {
  const where = { destinationId };
  if (interests.length) {
    where.categories = { some: { category: { slug: { in: interests.map((i) => i.toLowerCase()) } } } };
  }

  let places = await prisma.place.findMany({
    where,
    include: { categories: { include: { category: true } } },
    take: limit,
  });

  // If interest filtering returned too little, widen to all places for the destination.
  if (places.length < 6) {
    places = await prisma.place.findMany({
      where: { destinationId },
      include: { categories: { include: { category: true } } },
      take: limit,
    });
  }

  const popular = places.filter((p) => p.type === 'POPULAR');
  const hiddenGems = places.filter((p) => p.type === 'HIDDEN_GEM');
  return { popular, hiddenGems, all: places };
}

/** Retrieves a short weather outlook for the destination covering the trip window. */
async function retrieveWeather(coords, startDate, endDate) {
  if (!coords) return [];
  const days = Math.min(
    Math.max(1, Math.ceil((new Date(endDate) - new Date(startDate)) / 86400000) + 1),
    5 // OpenWeather free tier practically gives ~5 days of useful forecast
  );
  try {
    return await weatherProvider.getForecast(coords, days);
  } catch (err) {
    logger.error('retrievalService: weather retrieval failed', err.message);
    return [];
  }
}

/**
 * Master retrieval entrypoint used by ragService. Returns a single
 * `context` object ready to be embedded into the Gemini prompt.
 */
async function buildRetrievalContext({ destinationQuery, startLocation, startDate, endDate, interests }) {
  const { destination, geocoded, isCurated } = await findDestination(destinationQuery);

  const coords = destination
    ? { latitude: destination.latitude, longitude: destination.longitude }
    : geocoded
    ? { latitude: geocoded.latitude, longitude: geocoded.longitude }
    : null;

  const places = destination
    ? await retrievePlaces(destination.id, interests)
    : { popular: [], hiddenGems: [], all: [] };

  const weather = await retrieveWeather(coords, startDate, endDate);

  let startCoords = null;
  if (startLocation) {
    const geo = await mapsProvider.geocode(startLocation);
    if (geo) startCoords = { latitude: geo.latitude, longitude: geo.longitude };
  }

  let route = null;
  if (coords && startCoords) {
    route = await mapsProvider.getDirections(startCoords, coords);
  }

  return {
    isCurated,
    destinationName: destination?.name || destinationQuery,
    destinationDescription: destination?.description || geocoded?.formattedAddress || null,
    coords,
    startCoords,
    route,
    avgDailyBudgetInr: destination?.avgDailyBudgetInr || null,
    bestSeason: destination?.bestSeason || null,
    popularPlaces: places.popular.map(toPlaceContext),
    hiddenGems: places.hiddenGems.map(toPlaceContext),
    weather,
  };
}

function toPlaceContext(p) {
  return {
    id: p.id,
    name: p.name,
    description: p.description,
    type: p.type,
    latitude: p.latitude,
    longitude: p.longitude,
    avgCostInr: p.avgCostInr,
    rating: p.rating,
    categories: p.categories?.map((c) => c.category.name) || [],
  };
}

module.exports = { findDestination, retrievePlaces, retrieveWeather, buildRetrievalContext };
