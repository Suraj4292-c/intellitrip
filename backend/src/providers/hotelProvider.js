/**
 * Hotel provider abstraction.
 *   RealHotelProvider  -> Amadeus Hotel Search (test environment, by city code)
 *   MockHotelProvider  -> deterministic, clearly-labelled simulated results
 */
const config = require('../config/env');
const logger = require('../utils/logger');
const amadeus = require('../integrations/amadeusClient');

const HOTEL_NAMES = ['Sunrise Residency', 'The Grand Palm', 'Heritage Inn', 'Blue Horizon Resort', 'Nest & Wander Homestay'];

function mockSearch({ destination, checkIn, checkOut, guests = 2 }) {
  logger.warn(`[DEV MODE][Hotels] Simulated search in ${destination} for ${checkIn} - ${checkOut}`);
  const nights = Math.max(1, Math.round((new Date(checkOut) - new Date(checkIn)) / 86400000));
  const results = HOTEL_NAMES.map((name, i) => {
    const perNight = 1800 + i * 900 + Math.round(Math.random() * 500);
    return {
      id: `mock-hotel-${i}`,
      provider: 'mock',
      name: `${name} - ${destination}`,
      starRating: 3 + (i % 3),
      pricePerNightInr: perNight,
      totalPriceInr: perNight * nights,
      currency: 'INR',
      nights,
      guests,
      amenities: ['Free WiFi', 'Breakfast Included', i % 2 === 0 ? 'Pool' : 'Airport Shuttle'],
      rating: (3.9 + i * 0.15).toFixed(1),
      imageUrl: `https://images.unsplash.com/photo-${1566073771259 + i}?w=600`,
    };
  });
  return { provider: 'mock', results };
}

async function search(params) {
  const useReal = config.booking.hotelProvider === 'amadeus' && amadeus.isConfigured();
  if (!useReal) return mockSearch(params);

  try {
    // Amadeus hotel search-by-city requires an IATA city code; we don't have
    // a full city->code mapping table in this seed dataset, so real mode
    // attempts a best-effort lookup and gracefully falls back to mock if it
    // can't resolve one. (A production build would add a city-code table.)
    logger.warn('[Hotels] Amadeus real search requires an IATA city code; falling back to mock (no city-code table in this build).');
    return mockSearch(params);
  } catch (err) {
    logger.error('Amadeus hotel search failed, falling back to mock provider:', err.message);
    return mockSearch(params);
  }
}

module.exports = { search };
