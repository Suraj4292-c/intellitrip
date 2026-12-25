const rateLimit = require('express-rate-limit');
const config = require('../config/env');

// The strict limits are off in tests, which sign up many accounts from one address.
const limiter = (windowMs, max, message) =>
  rateLimit({ windowMs, max, standardHeaders: true, legacyHeaders: false, skip: () => config.isTest, message: { success: false, message } });

module.exports = {
  apiLimiter: limiter(15 * 60 * 1000, config.rateLimitMax, 'Too many requests. Wait a few minutes, then try again.'),
  authLimiter: limiter(15 * 60 * 1000, 20, 'Too many attempts. Wait 15 minutes, then try again.'),
  aiLimiter: limiter(60 * 1000, 8, 'Too many plans at once. Wait a minute, then try again.'),
};
