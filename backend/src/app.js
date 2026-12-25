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

// Vercel puts one proxy in front of the app; without this every visitor shares one rate limit.
app.set('trust proxy', 1);
app.use(helmet());
app.use(cors({ origin: config.clientUrl }));
app.use(compression());
app.use(express.json({ limit: '200kb' }));
if (!config.isTest) app.use(morgan(config.isProduction ? 'tiny' : 'dev'));

app.use('/api', apiLimiter, routes);
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
