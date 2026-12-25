/**
 * Cab / local transport provider abstraction.
 *
 * There is no free, student-accessible real-time cab booking API (Uber/Ola
 * require an approved commercial partner account), so this module always
 * runs the clearly-labelled MockCabProvider - the abstraction and response
 * shape are real and production-shaped, so swapping in a real Uber/Ola
 * partner API later only means implementing `search`/`book` here.
 */
const logger = require('../utils/logger');
const mapsProvider = require('../integrations/mapsProvider');

const CAB_TYPES = [
  { type: 'Hatchback', perKm: 12, base: 60 },
  { type: 'Sedan', perKm: 16, base: 80 },
  { type: 'SUV', perKm: 22, base: 100 },
];

async function search({ pickup, drop, pickupCoords, dropCoords }) {
  logger.warn(`[DEV MODE][Cabs] Simulated search ${pickup} -> ${drop}`);
  let distanceKm = 8;
  if (pickupCoords && dropCoords) {
    const directions = await mapsProvider.getDirections(pickupCoords, dropCoords);
    distanceKm = directions.distanceKm || distanceKm;
  }
  const results = CAB_TYPES.map((c, i) => ({
    id: `mock-cab-${i}`,
    provider: 'mock',
    vehicleType: c.type,
    estimatedDistanceKm: Math.round(distanceKm * 10) / 10,
    priceInr: Math.round(c.base + c.perKm * distanceKm),
    currency: 'INR',
    etaMinutes: 4 + i * 3,
    capacity: c.type === 'SUV' ? 6 : 4,
  }));
  return { provider: 'mock', results };
}

module.exports = { search };
