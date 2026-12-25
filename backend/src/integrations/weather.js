/**
 * Live forecasts from Open-Meteo (https://open-meteo.com, no key needed).
 * Forecasts reach 16 days ahead. Days beyond that have no entry: we never guess.
 */
const axios = require('axios');

const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';
const CACHE_MS = 30 * 60 * 1000;
const cache = new Map();

/** WMO weather codes grouped into the conditions the interface shows. */
function describe(code) {
  if (code === 0) return 'Clear';
  if (code <= 2) return 'Partly cloudy';
  if (code === 3) return 'Cloudy';
  if (code <= 48) return 'Fog';
  if (code <= 57) return 'Drizzle';
  if (code <= 67) return 'Rain';
  if (code <= 77) return 'Snow';
  if (code <= 82) return 'Rain showers';
  if (code <= 86) return 'Snow showers';
  return 'Thunderstorm';
}

async function getForecast({ latitude, longitude }) {
  const key = `${latitude.toFixed(2)},${longitude.toFixed(2)}`;
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < CACHE_MS) return hit.days;

  const { data } = await axios.get(FORECAST_URL, {
    timeout: 8000,
    params: {
      latitude,
      longitude,
      daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max',
      forecast_days: 16,
      timezone: 'auto',
    },
  });
  const d = data.daily;
  const days = d.time
    .map((date, i) => ({
      date,
      condition: describe(d.weather_code[i]),
      maxC: Math.round(d.temperature_2m_max[i]),
      minC: Math.round(d.temperature_2m_min[i]),
      rainChance: d.precipitation_probability_max[i] ?? null,
      known: d.weather_code[i] != null && d.temperature_2m_max[i] != null,
    }))
    .filter((day) => day.known)
    .map(({ known, ...day }) => day);
  if (cache.size > 500) cache.clear();
  cache.set(key, { at: Date.now(), days });
  return days;
}

module.exports = { getForecast };
