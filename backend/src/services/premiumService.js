/** Buying Premium through Razorpay. A payment counts only when Razorpay's signature on it checks out. */
const prisma = require('../utils/prisma');
const config = require('../config/env');
const ApiError = require('../utils/ApiError');
const razorpay = require('../integrations/razorpay');
const { planFor } = require('./plans');

async function createOrder(user) {
  if (!config.razorpay.isConfigured) throw ApiError.serviceUnavailable('Premium cannot be bought online yet.');
  if (planFor(user).tier === 'PREMIUM') throw ApiError.badRequest('You already have Premium.');
  const amountInr = config.razorpay.premiumPriceInr;
  const order = await razorpay.createOrder({ amountInr, receipt: `premium-${Date.now()}` });
  await prisma.payment.create({ data: { userId: user.id, amountInr, providerOrderId: order.id } });
  return { orderId: order.id, amountInr, keyId: config.razorpay.keyId };
}

async function confirmPayment(user, { orderId, paymentId, signature }) {
  const payment = await prisma.payment.findFirst({ where: { providerOrderId: orderId, userId: user.id } });
  if (!payment) throw ApiError.notFound('That payment could not be found.');
  if (!config.razorpay.isConfigured || !razorpay.isSignatureValid({ orderId, paymentId, signature })) {
    throw ApiError.badRequest('This payment could not be confirmed.');
  }
  const [, updated] = await prisma.$transaction([
    prisma.payment.update({ where: { id: payment.id }, data: { status: 'SUCCESS', providerPaymentId: paymentId } }),
    prisma.user.update({ where: { id: user.id }, data: { isPremium: true }, include: { preferences: true } }),
  ]);
  return updated;
}

module.exports = { createOrder, confirmPayment };
