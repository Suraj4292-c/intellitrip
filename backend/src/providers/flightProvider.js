/**
 * Flight provider abstraction.
 *   RealFlightProvider  -> Amadeus Flight Offers Search (test environment)
 *   MockFlightProvider  -> deterministic, clearly-labelled simulated results
 *
 * Selected by FLIGHT_PROVIDER env var ("mock" | "amadeus"). Falls back to
 * mock automatically (with a warning) if Amadeus credentials are missing or
 * the live call fails, so the booking flow never hard-crashes on a missing
 * optional API key.
 */
const config = require('../config/env');
const logger = require('../utils/logger');
const amadeus = require('../integrations/amadeusClient');

const AIRLINES = ['IndiGo', 'Air India', 'Vistara', 'SpiceJet', 'Akasa Air'];

function mockSearch({ origin, destination, departureDate, adults = 1 }) {
  logger.warn(`[DEV MODE][Flights] Simulated search ${origin} -> ${destination} on ${departureDate}`);
  const results = AIRLINES.slice(0, 4).map((airline, i) => {
    const basePrice = 2800 + i * 850 + Math.round(Math.random() * 900);
    return {
      id: `mock-flight-${i}`,
      provider: 'mock',
      airline,
      flightNumber: `${airline.slice(0, 2).toUpperCase()}${100 + i * 37}`,
      origin,
      destination,
      departureTime: `${departureDate}T0${6 + i * 3}:${i % 2 === 0 ? '15' : '45'}:00`,
      arrivalTime: `${departureDate}T0${9 + i * 3}:${i % 2 === 0 ? '10' : '40'}:00`,
      durationMinutes: 105 + i * 15,
      stops: i === 3 ? 1 : 0,
      priceInr: basePrice * adults,
      currency: 'INR',
      seatsAvailable: 4 + i,
    };
  });
  return { provider: 'mock', results };
}

async function mapAmadeusOffers(data, adults) {
  return (data.data || []).slice(0, 8).map((offer, i) => {
    const itin = offer.itineraries?.[0];
    const firstSeg = itin?.segments?.[0];
    const lastSeg = itin?.segments?.[itin.segments.length - 1];
    return {
      id: offer.id || `amadeus-${i}`,
      provider: 'amadeus',
      airline: firstSeg?.carrierCode || 'Unknown',
      flightNumber: `${firstSeg?.carrierCode || ''}${firstSeg?.number || ''}`,
      origin: firstSeg?.departure?.iataCode,
      destination: lastSeg?.arrival?.iataCode,
      departureTime: firstSeg?.departure?.at,
      arrivalTime: lastSeg?.arrival?.at,
      durationMinutes: null,
      stops: (itin?.segments?.length || 1) - 1,
      priceInr: Math.round(parseFloat(offer.price?.total || '0')),
      currency: offer.price?.currency || 'INR',
      seatsAvailable: offer.numberOfBookableSeats || null,
    };
  });
}

async function search(params) {
  const useReal = config.booking.flightProvider === 'amadeus' && amadeus.isConfigured();
  if (!useReal) return mockSearch(params);

  try {
    const data = await amadeus.searchFlightOffers(params);
    const results = await mapAmadeusOffers(data, params.adults);
    if (!results.length) return mockSearch(params);
    return { provider: 'amadeus', results };
  } catch (err) {
    logger.error('Amadeus flight search failed, falling back to mock provider:', err.message);
    return mockSearch(params);
  }
}

module.exports = { search };
