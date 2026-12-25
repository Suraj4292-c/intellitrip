const app = require('./app');
const config = require('./config/env');
const logger = require('./utils/logger');

const server = app.listen(config.port, () => {
  logger.info(`IntelliTrip backend listening on port ${config.port} [${config.nodeEnv}]`);
  if (!config.ai.isConfigured) logger.warn('GEMINI_API_KEY not set — AI planner running in DEVELOPMENT MODE (mock provider).');
  if (!config.maps.isConfigured) logger.warn('GOOGLE_MAPS_API_KEY not set — using approximate/mock geocoding fallback.');
  if (!config.weather.isConfigured) logger.warn('OPENWEATHER_API_KEY not set — weather running in DEVELOPMENT MODE (mock provider).');
  if (!config.email.isConfigured) logger.warn('SMTP not configured — email OTP running in DEVELOPMENT MODE (logged to console).');
  if (!config.sms.isConfigured) logger.warn('SMS provider not configured — mobile OTP running in DEVELOPMENT MODE (logged to console).');
  if (config.payment.provider === 'mock') logger.warn('PAYMENT_PROVIDER=mock — payments are SIMULATED, not real transactions.');
});

process.on('unhandledRejection', (reason) => {
  logger.error('Unhandled Rejection:', reason);
});

process.on('SIGTERM', () => {
  logger.info('SIGTERM received, shutting down gracefully...');
  server.close(() => process.exit(0));
});

module.exports = server;
