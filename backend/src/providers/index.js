const flightProvider = require('./flightProvider');
const hotelProvider = require('./hotelProvider');
const cabProvider = require('./cabProvider');
const experienceProvider = require('./experienceProvider');

const registry = {
  FLIGHT: flightProvider,
  HOTEL: hotelProvider,
  CAB: cabProvider,
  EXPERIENCE: experienceProvider,
};

function getProvider(category) {
  const provider = registry[category];
  if (!provider) throw new Error(`Unknown booking category: ${category}`);
  return provider;
}

module.exports = { getProvider };
