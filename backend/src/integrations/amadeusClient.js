/**
 * Amadeus for Developers - Self-Service APIs (https://developers.amadeus.com/).
 * Real, legitimate developer access with a generous free "test" environment
 * covering Flight Offers Search and Hotel Search - used here as the "real"
 * flight/hotel provider when AMADEUS_CLIENT_ID / AMADEUS_CLIENT_SECRET are
 * configured. The test environment returns realistic (not live production)
 * inventory, which is exactly what a student/developer account is meant for.
 */
const axios = require('axios');
const config = require('../config/env');
const logger = require('../utils/logger');

const BASE_URL = 'https://test.api.amadeus.com';
const client = axios.create({ baseURL: BASE_URL, timeout: 10000 });

let cachedToken = null;
let tokenExpiresAt = 0;

function isConfigured() {
  return Boolean(config.booking.amadeus.clientId && config.booking.amadeus.clientSecret);
}

async function getAccessToken() {
  if (cachedToken && Date.now() < tokenExpiresAt - 5000) return cachedToken;
  const { data } = await client.post(
    '/v1/security/oauth2/token',
    new URLSearchParams({
      grant_type: 'client_credentials',
      client_id: config.booking.amadeus.clientId,
      client_secret: config.booking.amadeus.clientSecret,
    }),
    { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
  );
  cachedToken = data.access_token;
  tokenExpiresAt = Date.now() + data.expires_in * 1000;
  return cachedToken;
}

async function authedGet(path, params) {
  const token = await getAccessToken();
  const { data } = await client.get(path, { params, headers: { Authorization: `Bearer ${token}` } });
  return data;
}

async function searchFlightOffers({ origin, destination, departureDate, adults = 1, returnDate }) {
  return authedGet('/v2/shopping/flight-offers', {
    originLocationCode: origin,
    destinationLocationCode: destination,
    departureDate,
    returnDate: returnDate || undefined,
    adults,
    max: 10,
    currencyCode: 'INR',
  });
}

async function searchHotelsByCity({ cityCode }) {
  return authedGet('/v1/reference-data/locations/hotels/by-city', { cityCode });
}

module.exports = { isConfigured, searchFlightOffers, searchHotelsByCity, getAccessToken };
