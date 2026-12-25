const prisma = require('../utils/prisma');
const config = require('../config/env');

/** Which optional services are switched on, so the interface offers only what works. */
function features(req, res) {
  const { ai, email, sms, razorpay } = config;
  res.json({
    success: true,
    data: {
      ai: ai.isConfigured,
      emailCodes: email.isConfigured,
      smsCodes: sms.isConfigured,
      premiumPriceInr: razorpay.isConfigured ? razorpay.premiumPriceInr : null,
    },
  });
}

async function health(req, res) {
  await prisma.$queryRaw`SELECT 1`;
  res.json({ success: true });
}

module.exports = { features, health };
