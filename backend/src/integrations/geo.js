/**
 * Place lookup (Open-Meteo geocoding), driving distance (OSRM) and nearby
 * emergency services (OpenStreetMap via Overpass). None of them needs a key.
 */
const axios = require('axios');
const logger = require('../utils/logger');

const GEOCODE_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const ROUTE_URL = 'https://router.project-osrm.org/route/v1/driving';
const OVERPASS_URL = 'https://overpass-api.de/api/interpreter';

/** Finds a town or city by name, preferring matches in India. */
async function geocode(query) {
  const name = query.split(',')[0].trim();
  if (name.length < 2) return null;
  try {
    const { data } = await axios.get(GEOCODE_URL, { timeout: 8000, params: { name, count: 10, language: 'en' } });
    const results = data.results || [];
    const match = results.find((r) => r.country_code === 'IN') || results[0];
    if (!match) return null;
    return {
      name: match.name,
      formattedAddress: [match.name, match.admin1, match.country].filter(Boolean).join(', '),
      latitude: match.latitude,
      longitude: match.longitude,
    };
  } catch (err) {
    logger.warn(`Geocoding failed: ${err.message}`);
    return null;
  }
}

function haversineKm(a, b) {
  const rad = (deg) => (deg * Math.PI) / 180;
  const h =
    Math.sin(rad(b.latitude - a.latitude) / 2) ** 2 +
    Math.cos(rad(a.latitude)) * Math.cos(rad(b.latitude)) * Math.sin(rad(b.longitude - a.longitude) / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(h));
}

/** Driving distance and time, or null when no road route is available. */
async function getDrive(from, to) {
  try {
    const path = `${from.longitude},${from.latitude};${to.longitude},${to.latitude}`;
    const { data } = await axios.get(`${ROUTE_URL}/${path}`, { timeout: 8000, params: { overview: 'false' } });
    const route = data.routes?.[0];
    if (!route) return null;
    return { distanceKm: Math.round(route.distance / 1000), durationMinutes: Math.round(route.duration / 60) };
  } catch (err) {
    logger.warn(`Routing failed: ${err.message}`);
    return null;
  }
}

/** Hospitals and police stations within 10 km, nearest first. Throws when the lookup fails. */
async function findEmergencyServices(origin) {
  const around = `(around:10000,${origin.latitude},${origin.longitude})`;
  const query = `[out:json][timeout:20];(nwr["amenity"="hospital"]${around};nwr["amenity"="police"]${around};);out center;`;
  const { data } = await axios.post(OVERPASS_URL, new URLSearchParams({ data: query }), {
    timeout: 25000,
    headers: { 'User-Agent': 'travel-planner-web-app/2.0' },
  });
  const services = (data.elements || [])
    .map((e) => {
      const latitude = e.lat ?? e.center?.lat;
      const longitude = e.lon ?? e.center?.lon;
      const tags = e.tags || {};
      return {
        id: `${e.type}-${e.id}`,
        kind: tags.amenity,
        name: tags['name:en'] || tags.name,
        phone: tags.phone || tags['contact:phone'] || null,
        latitude,
        longitude,
        distanceKm: latitude == null ? null : Math.round(haversineKm(origin, { latitude, longitude }) * 10) / 10,
      };
    })
    .filter((s) => s.name && s.distanceKm != null)
    .sort((a, b) => a.distanceKm - b.distanceKm);
  const nearest = (kind) => services.filter((s) => s.kind === kind).slice(0, 5);
  return { hospitals: nearest('hospital'), police: nearest('police') };
}

module.exports = { geocode, getDrive, findEmergencyServices, haversineKm };
