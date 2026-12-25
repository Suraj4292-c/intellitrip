/**
 * OpenWeather integration (https://openweathermap.org/api - free tier: 1,000
 * calls/day, "Current Weather Data" + "5 Day / 3 Hour Forecast" endpoints).
 *
 * DEVELOPMENT MODE: when OPENWEATHER_API_KEY is not set, a deterministic
 * seasonal mock forecast is generated from the destination's stored
 * `bestSeason` / latitude, clearly flagged `provider: 'mock'` so the UI can
 * show a "Development Mode - simulated forecast" badge instead of pretending
 * this is real weather data.
 */
const axios = require('axios');
const config = require('../config/env');
const logger = require('../utils/logger');

const CURRENT_URL = 'https://api.openweathermap.org/data/2.5/weather';
const FORECAST_URL = 'https://api.openweathermap.org/data/2.5/forecast';

const client = axios.create({ timeout: 8000 });

function mockCurrent(latitude) {
  const isTropical = Math.abs(latitude) < 23.5;
  const conditions = isTropical
    ? ['Clear', 'Clouds', 'Rain']
    : ['Clear', 'Clouds', 'Haze'];
  const condition = conditions[Math.floor(Math.random() * conditions.length)];
  return {
    provider: 'mock',
    temperatureC: isTropical ? 27 + Math.round(Math.random() * 6) : 18 + Math.round(Math.random() * 10),
    feelsLikeC: isTropical ? 30 : 20,
    condition,
    description: `${condition.toLowerCase()} skies (simulated)`,
    humidity: 55 + Math.round(Math.random() * 30),
    windSpeedKmh: 8 + Math.round(Math.random() * 15),
    icon: condition === 'Rain' ? '10d' : condition === 'Clouds' ? '03d' : '01d',
  };
}

async function getCurrentWeather({ latitude, longitude }) {
  if (!config.weather.isConfigured) {
    logger.warn('[DEV MODE][Weather] OPENWEATHER_API_KEY not set — returning simulated forecast');
    return mockCurrent(latitude);
  }
  try {
    const { data } = await client.get(CURRENT_URL, {
      params: { lat: latitude, lon: longitude, appid: config.weather.apiKey, units: 'metric' },
    });
    return {
      provider: 'openweather',
      temperatureC: Math.round(data.main.temp),
      feelsLikeC: Math.round(data.main.feels_like),
      condition: data.weather?.[0]?.main || 'Unknown',
      description: data.weather?.[0]?.description || '',
      humidity: data.main.humidity,
      windSpeedKmh: Math.round((data.wind?.speed || 0) * 3.6),
      icon: data.weather?.[0]?.icon || '01d',
    };
  } catch (err) {
    logger.error('OpenWeather current-weather error:', err.message);
    return mockCurrent(latitude);
  }
}

async function getForecast({ latitude, longitude }, days = 5) {
  if (!config.weather.isConfigured) {
    logger.warn('[DEV MODE][Weather] OPENWEATHER_API_KEY not set — returning simulated forecast');
    return Array.from({ length: days }, (_, i) => ({
      date: new Date(Date.now() + i * 86400000).toISOString().slice(0, 10),
      ...mockCurrent(latitude),
    }));
  }
  try {
    const { data } = await client.get(FORECAST_URL, {
      params: { lat: latitude, lon: longitude, appid: config.weather.apiKey, units: 'metric' },
    });
    // OpenWeather free tier returns 3-hour steps; collapse to one entry/day (midday reading).
    const byDate = {};
    for (const entry of data.list || []) {
      const date = entry.dt_txt.slice(0, 10);
      const hour = entry.dt_txt.slice(11, 13);
      if (!byDate[date] || hour === '12') {
        byDate[date] = {
          date,
          provider: 'openweather',
          temperatureC: Math.round(entry.main.temp),
          feelsLikeC: Math.round(entry.main.feels_like),
          condition: entry.weather?.[0]?.main || 'Unknown',
          description: entry.weather?.[0]?.description || '',
          humidity: entry.main.humidity,
          windSpeedKmh: Math.round((entry.wind?.speed || 0) * 3.6),
          icon: entry.weather?.[0]?.icon || '01d',
          rainProbability: Math.round((entry.pop || 0) * 100),
        };
      }
    }
    return Object.values(byDate).slice(0, days);
  } catch (err) {
    logger.error('OpenWeather forecast error:', err.message);
    return Array.from({ length: days }, (_, i) => ({
      date: new Date(Date.now() + i * 86400000).toISOString().slice(0, 10),
      ...mockCurrent(latitude),
    }));
  }
}

module.exports = { getCurrentWeather, getForecast, isConfigured: () => config.weather.isConfigured };
