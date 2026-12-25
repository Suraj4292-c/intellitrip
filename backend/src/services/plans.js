/**
 * Free and Premium plans. Premium is always decided here, on the server.
 * An address on the PREMIUM_EMAILS list counts only once it has been verified,
 * so typing someone else's address at sign-up gets nobody Premium.
 */
const config = require('../config/env');
const prisma = require('../utils/prisma');
const ApiError = require('../utils/ApiError');

const PLANS = {
  FREE: { tier: 'FREE', aiPerDay: 5, maxTripDays: 7 },
  PREMIUM: { tier: 'PREMIUM', aiPerDay: null, maxTripDays: 21 },
};

const isListed = (user, emails) => user.isEmailVerified && emails.includes(user.email.toLowerCase());

const planFor = (user) => (user.isPremium || isListed(user, config.premiumEmails()) ? PLANS.PREMIUM : PLANS.FREE);

const roleFor = (user) => (isListed(user, config.adminEmails()) ? 'ADMIN' : user.role);

async function assertCanUseAi(user) {
  const { aiPerDay } = planFor(user);
  if (aiPerDay === null) return;
  const since = new Date(Date.now() - 86400000);
  const used = await prisma.aiUsage.count({ where: { userId: user.id, createdAt: { gte: since } } });
  if (used >= aiPerDay) {
    throw ApiError.tooMany(`You have used all ${aiPerDay} AI plans for today on the Free plan. Try again tomorrow.`);
  }
}

const recordAiUse = (userId) => prisma.aiUsage.create({ data: { userId } });

module.exports = { planFor, roleFor, assertCanUseAi, recordAiUse };
