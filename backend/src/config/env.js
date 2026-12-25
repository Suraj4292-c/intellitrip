/**
 * Central configuration. Everything else reads settings from here.
 * Optional services report `isConfigured`, and the features that need them are
 * switched off (never simulated) when the settings are missing.
 */
const { createHmac } = require('node:crypto');
require('dotenv').config();

const isProduction = process.env.NODE_ENV === 'production';

const int = (value, fallback) => {
  const parsed = parseInt(value, 10);
  return Number.isFinite(parsed) ? parsed : fallback;
};
const list = (value) =>
  (value || '')
    .split(',')
    .map((v) => v.trim().toLowerCase())
    .filter(Boolean);

/**
 * Signs login sessions. Without JWT_SECRET it is derived from the database address, which holds a
 * long random password that only the server knows. Changing that password then logs everyone out.
 */
function jwtSecret() {
  if (process.env.JWT_SECRET) return process.env.JWT_SECRET;
  if (!isProduction) return 'local_development_secret';
  // No other fallback: a guessable secret would let anyone sign in as anyone.
  return process.env.DATABASE_URL ? createHmac('sha256', process.env.DATABASE_URL).update('intellitrip login sessions').digest('hex') : null;
}

const config = {
  isProduction,
  isTest: process.env.NODE_ENV === 'test',
  port: int(process.env.PORT, 5000),
  // Only needed when the web app is served from a different origin than the API.
  clientUrl: process.env.CLIENT_URL || (isProduction ? false : 'http://localhost:5173'),

  auth: {
    jwtSecret: jwtSecret(),
    jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
    bcryptRounds: int(process.env.BCRYPT_SALT_ROUNDS, 10),
    otpExpiryMinutes: 10,
  },

  // Accounts that get Premium once their email address is verified.
  premiumEmails: () => list(process.env.PREMIUM_EMAILS),
  // Accounts that get the admin area once their email address is verified.
  adminEmails: () => list(process.env.ADMIN_EMAILS),

  ai: {
    apiKey: process.env.GEMINI_API_KEY || '',
    // Brought in one after another, so a slow, retired or overloaded model does not stop the planner.
    models: [
      ...new Set([process.env.GEMINI_MODEL, 'gemini-flash-latest', 'gemini-3.5-flash-lite', 'gemini-3.6-flash'].filter(Boolean)),
    ],
    get isConfigured() {
      return Boolean(this.apiKey);
    },
  },

  email: {
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: int(process.env.SMTP_PORT, 465),
    user: process.env.SMTP_USER || '',
    // Google shows app passwords in groups of four; the spaces are not part of them.
    pass: (process.env.SMTP_PASS || '').replace(/\s+/g, ''),
    from: process.env.EMAIL_FROM || `IntelliTrip <${process.env.SMTP_USER || ''}>`,
    get isConfigured() {
      return Boolean(this.user && this.pass);
    },
  },

  sms: {
    accountSid: process.env.SMS_ACCOUNT_SID || '',
    authToken: process.env.SMS_AUTH_TOKEN || '',
    fromNumber: process.env.SMS_FROM_NUMBER || '',
    get isConfigured() {
      return Boolean(this.accountSid && this.authToken && this.fromNumber);
    },
  },

  razorpay: {
    keyId: process.env.RAZORPAY_KEY_ID || '',
    keySecret: process.env.RAZORPAY_KEY_SECRET || '',
    premiumPriceInr: int(process.env.PREMIUM_PRICE_INR, 0),
    get isConfigured() {
      return Boolean(this.keyId && this.keySecret && this.premiumPriceInr > 0);
    },
  },

  rateLimitMax: int(process.env.RATE_LIMIT_MAX, 300),
};

module.exports = config;
