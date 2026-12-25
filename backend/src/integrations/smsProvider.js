/**
 * SMS / mobile OTP integration.
 *
 * REAL PROVIDER: Twilio (https://www.twilio.com/try-twilio) - free trial
 * credits available for a student/developer account. Configure
 * SMS_ACCOUNT_SID / SMS_AUTH_TOKEN / SMS_FROM_NUMBER in backend/.env.
 *
 * DEVELOPMENT MODE: when Twilio is not configured, the OTP is logged to
 * the console (clearly labelled DEVELOPMENT MODE) instead of failing.
 */
const config = require('../config/env');
const logger = require('../utils/logger');

let twilioClient = null;
function getClient() {
  if (!config.sms.isConfigured) return null;
  if (!twilioClient) {
    // Lazily require so the dependency is optional at runtime if unused.
    const twilio = require('twilio');
    twilioClient = twilio(config.sms.accountSid, config.sms.authToken);
  }
  return twilioClient;
}

/**
 * @param {{to: string, body: string}} opts
 * @returns {Promise<{provider: 'twilio'|'mock', sid: string}>}
 */
async function sendSms({ to, body }) {
  const client = getClient();

  if (!client) {
    logger.warn(`[DEV MODE][SMS] To: ${to} | ${body}`);
    return { provider: 'mock', sid: `mock-${Date.now()}` };
  }

  try {
    const message = await Promise.race([
      client.messages.create({ to, from: config.sms.fromNumber, body }),
      new Promise((_, reject) => setTimeout(() => reject(new Error('SMS send timeout')), 10000)),
    ]);
    return { provider: 'twilio', sid: message.sid };
  } catch (err) {
    logger.error('SMS send failed, falling back to console log:', err.message);
    logger.warn(`[DEV FALLBACK][SMS] To: ${to} | ${body}`);
    return { provider: 'mock-fallback', sid: `fallback-${Date.now()}` };
  }
}

module.exports = { sendSms, isConfigured: () => config.sms.isConfigured };
