/**
 * Tourist experience / activity provider abstraction (guided tours, local
 * classes, adventure activities). Backed by curated Place data (type-filterable
 * by category) rather than a canned list, plus a clearly-labelled mock price
 * & availability layer - a real integration (e.g. a GetYourGuide/Viator
 * partner API) would replace only the pricing/availability portion below.
 */
const logger = require('../utils/logger');
const prisma = require('../utils/prisma');

async function search({ destinationId, category }) {
  logger.warn('[DEV MODE][Experiences] Simulated pricing/availability layered on curated place data');
  const where = { destinationId };
  if (category) where.categories = { some: { category: { slug: category } } };

  const places = await prisma.place.findMany({ where, take: 12, include: { categories: { include: { category: true } } } });

  const results = places.map((p, i) => ({
    id: `exp-${p.id}`,
    provider: 'mock',
    placeId: p.id,
    name: `${p.name} Guided Experience`,
    description: p.description,
    priceInr: p.avgCostInr || 500 + i * 100,
    currency: 'INR',
    durationHours: 2 + (i % 3),
    category: p.categories?.[0]?.category?.name || 'Sightseeing',
    availableSlotsToday: 3 + (i % 5),
  }));
  return { provider: 'mock', results };
}

module.exports = { search };
