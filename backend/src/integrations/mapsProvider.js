/**
 * Google Maps Platform integration: Geocoding, Places, Directions.
 *
 * Enable these APIs in Google Cloud Console for your key:
 *   - Geocoding API
 *   - Places API
 *   - Directions API (or the newer Routes API)
 *   - Maps JavaScript API (used by the frontend, same key restricted by referrer)
 *
 * DEVELOPMENT MODE: when GOOGLE_MAPS_API_KEY is not set, geocode/directions
 * calls fall back to the curated coordinates already stored in the database
 * (see Destination/Place models) or a simple straight-line distance
 * estimate. This is clearly logged and never presented as live map data.
 */
const axios = require('axios');
const config = require('../config/env');
const logger = require('../utils/logger');

const GEOCODE_URL = 'https://maps.googleapis.com/maps/api/geocode/json';
const DIRECTIONS_URL = 'https://maps.googleapis.com/maps/api/directions/json';
const PLACES_TEXTSEARCH_URL = 'https://maps.googleapis.com/maps/api/place/textsearch/json';

const client = axios.create({ timeout: 8000 });

/** Geocode a free-text address/place name to lat/lng. */
async function geocode(address) {
  if (!config.maps.isConfigured) {
    logger.warn(`[DEV MODE][Maps] geocode("${address}") — no GOOGLE_MAPS_API_KEY, returning null (use curated DB coordinates instead)`);
    return null;
  }
  try {
    const { data } = await client.get(GEOCODE_URL, { params: { address, key: config.maps.apiKey } });
    if (data.status !== 'OK' || !data.results?.length) return null;
    const result = data.results[0];
    return {
      formattedAddress: result.formatted_address,
      latitude: result.geometry.location.lat,
      longitude: result.geometry.location.lng,
      placeId: result.place_id,
      provider: 'google',
    };
  } catch (err) {
    logger.error('Google Geocoding API error:', err.message);
    return null;
  }
}

/** Text search for places (used for supplementing curated data with live results). */
async function searchPlaces(query, { latitude, longitude } = {}) {
  if (!config.maps.isConfigured) {
    logger.warn(`[DEV MODE][Maps] searchPlaces("${query}") — no GOOGLE_MAPS_API_KEY configured`);
    return { provider: 'mock', results: [] };
  }
  try {
    const params = { query, key: config.maps.apiKey };
    if (latitude && longitude) params.location = `${latitude},${longitude}`;
    const { data } = await client.get(PLACES_TEXTSEARCH_URL, { params });
    if (data.status !== 'OK') return { provider: 'google', results: [] };
    return {
      provider: 'google',
      results: (data.results || []).slice(0, 10).map((r) => ({
        name: r.name,
        address: r.formatted_address,
        latitude: r.geometry?.location?.lat,
        longitude: r.geometry?.location?.lng,
        rating: r.rating ?? null,
        userRatingsTotal: r.user_ratings_total ?? null,
        placeId: r.place_id,
      })),
    };
  } catch (err) {
    logger.error('Google Places API error:', err.message);
    return { provider: 'google', results: [], error: err.message };
  }
}

/** Great-circle distance in km between two coordinates (Haversine). Used for the mock/dev fallback. */
function haversineKm(a, b) {
  const R = 6371;
  const dLat = ((b.latitude - a.latitude) * Math.PI) / 180;
  const dLng = ((b.longitude - a.longitude) * Math.PI) / 180;
  const lat1 = (a.latitude * Math.PI) / 180;
  const lat2 = (b.latitude * Math.PI) / 180;
  const h =
    Math.sin(dLat / 2) ** 2 + Math.sin(dLng / 2) ** 2 * Math.cos(lat1) * Math.cos(lat2);
  return R * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

/**
 * Get a driving route between two points (ordered waypoints supported).
 * Falls back to straight-line distance estimation in dev mode.
 */
async function getDirections(origin, destination, waypoints = []) {
  if (!config.maps.isConfigured) {
    const distanceKm = haversineKm(origin, destination);
    logger.warn(`[DEV MODE][Maps] getDirections — estimating straight-line distance (${distanceKm.toFixed(1)}km), no live route.`);
    return {
      provider: 'mock',
      distanceKm: Math.round(distanceKm * 10) / 10,
      durationMinutes: Math.round((distanceKm / 35) * 60), // assume avg 35km/h
      polyline: null,
      steps: [],
    };
  }
  try {
    const params = {
      origin: `${origin.latitude},${origin.longitude}`,
      destination: `${destination.latitude},${destination.longitude}`,
      key: config.maps.apiKey,
    };
    if (waypoints.length) {
      params.waypoints = waypoints.map((w) => `${w.latitude},${w.longitude}`).join('|');
    }
    const { data } = await client.get(DIRECTIONS_URL, { params });
    if (data.status !== 'OK' || !data.routes?.length) {
      return { provider: 'google', distanceKm: null, durationMinutes: null, polyline: null, steps: [] };
    }
    const route = data.routes[0];
    const leg = route.legs[0];
    return {
      provider: 'google',
      distanceKm: leg.distance.value / 1000,
      durationMinutes: Math.round(leg.duration.value / 60),
      polyline: route.overview_polyline?.points || null,
      steps: leg.steps?.map((s) => ({
        instruction: s.html_instructions,
        distanceMeters: s.distance.value,
      })) || [],
    };
  } catch (err) {
    logger.error('Google Directions API error:', err.message);
    const distanceKm = haversineKm(origin, destination);
    return {
      provider: 'mock-fallback',
      distanceKm: Math.round(distanceKm * 10) / 10,
      durationMinutes: Math.round((distanceKm / 35) * 60),
      polyline: null,
      steps: [],
    };
  }
}

module.exports = { geocode, searchPlaces, getDirections, haversineKm, isConfigured: () => config.maps.isConfigured };
