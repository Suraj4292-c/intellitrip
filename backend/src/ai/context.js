/** Gathers the facts a plan is built on: our guides, the live forecast and the drive. */
const prisma = require('../utils/prisma');
const logger = require('../utils/logger');
const weather = require('../integrations/weather');
const geo = require('../integrations/geo');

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

async function buildContext({ destinationQuery, startLocation, dates }) {
  const destination = await findDestination(destinationQuery);
  const [located, start] = await Promise.all([
    destination ? null : geo.geocode(destinationQuery),
    startLocation ? geo.geocode(startLocation) : null,
  ]);
  const found = destination || located;
  const coords = found && { latitude: found.latitude, longitude: found.longitude };
  const [forecast, drive] = await Promise.all([forecastFor(coords, dates), coords && start ? geo.getDrive(start, coords) : null]);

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
    places: (destination?.places || []).map((p) => ({
      id: p.id,
      name: p.name,
      description: p.description,
      type: p.type === 'HIDDEN_GEM' ? 'hidden_gem' : 'popular',
      latitude: p.latitude,
      longitude: p.longitude,
      avgCostInr: p.avgCostInr,
      categories: p.categories.map((c) => c.category.slug),
    })),
  };
}

/** The part of the context worth sending to the model. */
const forPrompt = ({ destination, start, ...rest }) => ({ ...rest, startingFrom: start?.name || null });

module.exports = { buildContext, forPrompt };
