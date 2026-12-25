const weather = require('../integrations/weather');
const prisma = require('../utils/prisma');
const logger = require('../utils/logger');
const ApiError = require('../utils/ApiError');

async function forecastByDestination(req, res) {
  const destination = await prisma.destination.findUnique({ where: { slug: req.params.slug } });
  if (!destination) throw ApiError.notFound('We have no guide for that destination.');
  try {
    res.json({ success: true, data: { forecast: await weather.getForecast(destination) } });
  } catch (err) {
    logger.warn(`Forecast failed: ${err.message}`);
    throw ApiError.serviceUnavailable('The forecast is not available right now.');
  }
}

module.exports = { forecastByDestination };
