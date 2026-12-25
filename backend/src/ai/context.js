/** Gathers the facts a plan is built on: retrieved places and travel guide passages, the live forecast and the drive. */
const prisma = require('../utils/prisma');
const logger = require('../utils/logger');
const weather = require('../integrations/weather');
const geo = require('../integrations/geo');
const { retrieve } = require('../rag/retriever');

async function findDestination(query) {
  const name = query.split(',')[0].trim();
  return prisma.destination.findFirst({
    where: { OR: [{ name: { equals: name, mode: 'insensitive' } }, { slug: name.toLowerCase().replace(/\s+/g, '-') }] },
    include: { places: { include: { categories: { include: { category: true } } } } },
  });
}

async function forecastFor(coords, dates) {
  if (!coords) return [];
  try {
    return (await weather.getForecast(coords)).filter((day) => dates.includes(day.date));
  } catch (err) {
    logger.warn(`Forecast unavailable for planning: ${err.message}`);
    return [];
  }
}

const toPlace = (p) => ({
  id: p.id,
  name: p.name,
  description: p.description,
  type: p.type === 'HIDDEN_GEM' ? 'hidden_gem' : 'popular',
  latitude: p.latitude,
  longitude: p.longitude,
  avgCostInr: p.avgCostInr,
  categories: p.categories.map((c) => c.category.slug),
});

/**
 * `question` is what the traveller wants, in words, and decides what is retrieved.
 * `places` holds every place of our guide; `relevantPlaces` the retrieved ones, best first.
 */
async function buildContext({ destinationQuery, startLocation, dates, question }) {
  const destination = await findDestination(destinationQuery);
  const [located, start] = await Promise.all([
    destination ? null : geo.geocode(destinationQuery),
    startLocation ? geo.geocode(startLocation) : null,
  ]);
  const found = destination || located;
  const coords = found && { latitude: found.latitude, longitude: found.longitude };
  const name = destination?.name || destinationQuery.split(',')[0].trim();
  const places = (destination?.places || []).map(toPlace);
  const [forecast, drive, retrieved] = await Promise.all([
    forecastFor(coords, dates),
    coords && start ? geo.getDrive(start, coords) : null,
    retrieve({ area: destination?.slug || name.toLowerCase().replace(/\s+/g, '-'), name, coords, places, question, dayCount: dates.length }),
  ]);
  const byId = new Map(places.map((p) => [p.id, p]));
  const relevantPlaces = retrieved.placeIds.map((id) => byId.get(id)).filter(Boolean);

  return {
    destination,
    coords,
    start: start && { name: start.name, latitude: start.latitude, longitude: start.longitude },
    destinationName: destination?.name || destinationQuery,
    destinationDescription: destination?.description || located?.formattedAddress || '',
    avgDailyBudgetInr: destination?.avgDailyBudgetInr || null,
    bestSeason: destination?.bestSeason || null,
    drive,
    forecast,
    places,
    relevantPlaces: relevantPlaces.length ? relevantPlaces : places,
    passages: retrieved.passages,
  };
}

/** The part of the context worth sending to the model. */
const forPrompt = ({ destination, start, places, relevantPlaces, passages, ...rest }) => ({
  ...rest,
  startingFrom: start?.name || null,
  places: relevantPlaces,
  passages: passages.map((p) => ({ from: p.title, text: p.content })),
});

/** The articles behind the passages, for the trip page. */
const sourcesOf = ({ passages }) =>
  [...new Map(passages.map((p) => [p.url, { title: p.title.split(', ')[0], url: p.url }])).values()];

module.exports = { buildContext, forPrompt, sourcesOf };
