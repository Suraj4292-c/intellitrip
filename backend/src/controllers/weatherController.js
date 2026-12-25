const weatherProvider = require('../integrations/weatherProvider');
const prisma = require('../utils/prisma');
const ApiError = require('../utils/ApiError');

async function currentByCoords(req, res) {
  const { lat, lng } = req.query;
  if (!lat || !lng) throw ApiError.badRequest('lat and lng query params are required');
  const weather = await weatherProvider.getCurrentWeather({ latitude: parseFloat(lat), longitude: parseFloat(lng) });
  res.json({ success: true, data: { weather } });
}

async function forecastByCoords(req, res) {
  const { lat, lng, days } = req.query;
  if (!lat || !lng) throw ApiError.badRequest('lat and lng query params are required');
  const forecast = await weatherProvider.getForecast({ latitude: parseFloat(lat), longitude: parseFloat(lng) }, days ? parseInt(days, 10) : 5);
  res.json({ success: true, data: { forecast } });
}

async function forecastByDestination(req, res) {
  const destination = await prisma.destination.findUnique({ where: { slug: req.params.slug } });
  if (!destination) throw ApiError.notFound('Destination not found');
  const [current, forecast] = await Promise.all([
    weatherProvider.getCurrentWeather({ latitude: destination.latitude, longitude: destination.longitude }),
    weatherProvider.getForecast({ latitude: destination.latitude, longitude: destination.longitude }, 5),
  ]);
  res.json({ success: true, data: { current, forecast } });
}

module.exports = { currentByCoords, forecastByCoords, forecastByDestination };
