/**
 * Centralised environment configuration.
 * Every other module should read config from here instead of calling
 * `process.env.X` directly - this keeps defaults and "is this feature
 * configured?" checks in one place, and makes it trivial to see which
 * integrations are running in DEVELOPMENT MODE (mock providers).
 */
require('dotenv').config();

const bool = (val, fallback = false) => {
  if (val === undefined || val === null || val === '') return fallback;
  return ['true', '1', 'yes', 'on'].includes(String(val).toLowerCase());
};

const config = {
  nodeEnv: process.env.NODE_ENV || 'development',
  isProduction: process.env.NODE_ENV === 'production',
  isTest: process.env.NODE_ENV === 'test',
  port: parseInt(process.env.PORT || '5000', 10),
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',

  database: {
    url: process.env.DATABASE_URL,
  },

  auth: {
    jwtSecret: process.env.JWT_SECRET || 'dev_insecure_secret_change_me',
    jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
    jwtRefreshSecret: process.env.JWT_REFRESH_SECRET || 'dev_insecure_refresh_secret_change_me',
    jwtRefreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '30d',
    bcryptSaltRounds: parseInt(process.env.BCRYPT_SALT_ROUNDS || '10', 10),
    otpExpiryMinutes: parseInt(process.env.OTP_EXPIRY_MINUTES || '10', 10),
    otpLength: parseInt(process.env.OTP_LENGTH || '6', 10),
  },

  ai: {
    geminiApiKey: process.env.GEMINI_API_KEY || '',
    geminiModel: process.env.GEMINI_MODEL || 'gemini-1.5-flash',
    get isConfigured() {
      return Boolean(process.env.GEMINI_API_KEY);
    },
  },

  maps: {
    apiKey: process.env.GOOGLE_MAPS_API_KEY || '',
    get isConfigured() {
      return Boolean(process.env.GOOGLE_MAPS_API_KEY);
    },
  },

  weather: {
    apiKey: process.env.OPENWEATHER_API_KEY || '',
    get isConfigured() {
      return Boolean(process.env.OPENWEATHER_API_KEY);
    },
  },

  email: {
    apiKey: process.env.EMAIL_API_KEY || '',
    from: process.env.EMAIL_FROM || 'IntelliTrip <no-reply@intellitrip.dev>',
    smtpHost: process.env.SMTP_HOST || '',
    smtpPort: parseInt(process.env.SMTP_PORT || '587', 10),
    smtpUser: process.env.SMTP_USER || '',
    smtpPass: process.env.SMTP_PASS || '',
    get isConfigured() {
      return Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
    },
  },

  sms: {
    apiKey: process.env.SMS_API_KEY || '',
    accountSid: process.env.SMS_ACCOUNT_SID || '',
    authToken: process.env.SMS_AUTH_TOKEN || '',
    fromNumber: process.env.SMS_FROM_NUMBER || '',
    get isConfigured() {
      return Boolean(process.env.SMS_ACCOUNT_SID && process.env.SMS_AUTH_TOKEN && process.env.SMS_FROM_NUMBER);
    },
  },

  booking: {
    apiKey: process.env.BOOKING_API_KEY || '',
    secret: process.env.BOOKING_SECRET || '',
    flightProvider: process.env.FLIGHT_PROVIDER || 'mock',
    hotelProvider: process.env.HOTEL_PROVIDER || 'mock',
    cabProvider: process.env.CAB_PROVIDER || 'mock',
    amadeus: {
      clientId: process.env.AMADEUS_CLIENT_ID || '',
      clientSecret: process.env.AMADEUS_CLIENT_SECRET || '',
    },
  },

  payment: {
    provider: process.env.PAYMENT_PROVIDER || 'mock',
    apiKey: process.env.PAYMENT_API_KEY || '',
    secret: process.env.PAYMENT_SECRET || '',
    razorpay: {
      keyId: process.env.RAZORPAY_KEY_ID || '',
      keySecret: process.env.RAZORPAY_KEY_SECRET || '',
      webhookSecret: process.env.RAZORPAY_WEBHOOK_SECRET || '',
    },
    get isConfigured() {
      return Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);
    },
  },

  rateLimit: {
    windowMs: 15 * 60 * 1000,
    max: parseInt(process.env.RATE_LIMIT_MAX || '300', 10),
  },
};

module.exports = config;
