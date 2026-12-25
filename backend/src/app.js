require('express-async-errors');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');

const config = require('./config/env');
const routes = require('./routes');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');
const { apiLimiter } = require('./middleware/rateLimiter');

const app = express();

app.use(helmet({ crossOriginResourcePolicy: false }));
app.use(
  cors({
    origin: config.clientUrl,
    credentials: true,
  })
);
app.use(compression());
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));

if (!config.isTest) {
  app.use(morgan(config.isProduction ? 'combined' : 'dev'));
}

app.get('/health', (req, res) => {
  res.json({
    success: true,
    service: 'intellitrip-backend',
    status: 'ok',
    timestamp: new Date().toISOString(),
    developmentMode: {
      ai: !config.ai.isConfigured,
      maps: !config.maps.isConfigured,
      weather: !config.weather.isConfigured,
      email: !config.email.isConfigured,
      sms: !config.sms.isConfigured,
      payments: config.payment.provider === 'mock',
      bookings: {
        flights: config.booking.flightProvider === 'mock',
        hotels: config.booking.hotelProvider === 'mock',
        cabs: config.booking.cabProvider === 'mock',
      },
    },
  });
});

app.use('/api', apiLimiter, routes);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
