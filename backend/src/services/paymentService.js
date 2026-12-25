const prisma = require('../utils/prisma');
const ApiError = require('../utils/ApiError');
const paymentProvider = require('../integrations/paymentProvider');

async function initiate({ userId, bookingId, method, upiApp }) {
  const booking = await prisma.booking.findFirst({ where: { id: bookingId, userId } });
  if (!booking) throw ApiError.notFound('Booking not found');
  if (booking.status === 'CONFIRMED') throw ApiError.badRequest('This booking is already confirmed');

  const order = await paymentProvider.createOrder({
    amountInr: booking.totalAmountInr,
    receipt: `booking_${booking.id}`,
    notes: { bookingId: booking.id, userId },
  });

  const payment = await prisma.payment.create({
    data: {
      userId,
      bookingId,
      provider: order.provider,
      method,
      upiApp: upiApp || null,
      status: 'CREATED',
      amountInr: booking.totalAmountInr,
      providerOrderId: order.orderId,
    },
  });

  return {
    payment,
    order,
    // Frontend uses this to decide whether to launch real Razorpay Checkout
    // (redirects to the user's chosen UPI app) or the DevMockCheckout screen.
    checkoutMode: order.provider === 'razorpay' ? 'razorpay' : 'mock',
    razorpayKeyId: order.razorpayKeyId,
  };
}

async function verify({ paymentRecordId, providerOrderId, providerPaymentId, providerSignature }) {
  const payment = await prisma.payment.findUnique({ where: { id: paymentRecordId } });
  if (!payment) throw ApiError.notFound('Payment record not found');

  const isValid = paymentProvider.verifySignature({
    orderId: providerOrderId,
    paymentId: providerPaymentId,
    signature: providerSignature,
  });

  if (!isValid) {
    await prisma.payment.update({ where: { id: payment.id }, data: { status: 'FAILED', failureReason: 'Signature verification failed' } });
    throw ApiError.badRequest('Payment verification failed');
  }

  const updated = await prisma.payment.update({
    where: { id: payment.id },
    data: { status: 'SUCCESS', providerPaymentId, providerSignature },
  });

  await prisma.booking.update({ where: { id: payment.bookingId }, data: { status: 'CONFIRMED', providerRef: providerPaymentId } });

  return updated;
}

/** DEVELOPMENT MODE ONLY: simulates a payment outcome without a real gateway. */
async function mockComplete({ paymentRecordId, outcome }) {
  const payment = await prisma.payment.findUnique({ where: { id: paymentRecordId } });
  if (!payment) throw ApiError.notFound('Payment record not found');
  if (payment.provider !== 'mock') throw ApiError.badRequest('This payment is not in development/mock mode');

  if (outcome === 'success') {
    const sim = paymentProvider.simulateMockPayment(payment.providerOrderId);
    const updated = await prisma.payment.update({
      where: { id: payment.id },
      data: { status: 'SUCCESS', providerPaymentId: sim.paymentId },
    });
    await prisma.booking.update({ where: { id: payment.bookingId }, data: { status: 'CONFIRMED', providerRef: sim.paymentId } });
    return updated;
  }

  const updated = await prisma.payment.update({
    where: { id: payment.id },
    data: { status: 'FAILED', failureReason: 'Simulated failure (development mode)' },
  });
  await prisma.booking.update({ where: { id: payment.bookingId }, data: { status: 'FAILED' } });
  return updated;
}

async function listForUser(userId) {
  return prisma.payment.findMany({ where: { userId }, include: { booking: true }, orderBy: { createdAt: 'desc' } });
}

module.exports = { initiate, verify, mockComplete, listForUser };
