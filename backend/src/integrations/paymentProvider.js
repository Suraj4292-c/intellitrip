/**
 * Payment / UPI gateway integration.
 *
 * REAL PROVIDER: Razorpay (https://dashboard.razorpay.com/ - free to sign up,
 * test mode keys work immediately with no business verification needed for
 * development). Razorpay's Standard Checkout natively supports UPI
 * (including direct app redirection to Google Pay, PhonePe, Paytm and any
 * other UPI app installed on the user's device), cards, netbanking and
 * wallets - so "supports UPI app redirection" is satisfied by Razorpay
 * Checkout itself; we don't need to hand-roll deep links.
 *
 * DEVELOPMENT MODE: when RAZORPAY_KEY_ID/RAZORPAY_KEY_SECRET are not set,
 * a MockPaymentProvider simulates order creation and payment verification
 * so the full booking -> pay -> confirm flow is testable end-to-end. Mock
 * results are always tagged `provider: 'mock'` and the frontend renders a
 * clearly labelled "Development Mode - simulated payment" screen instead of
 * a real UPI checkout - simulated payments are NEVER represented as real.
 */
const crypto = require('crypto');
const config = require('../config/env');
const logger = require('../utils/logger');

let razorpayInstance = null;
function getRazorpay() {
  if (!config.payment.isConfigured) return null;
  if (!razorpayInstance) {
    const Razorpay = require('razorpay');
    razorpayInstance = new Razorpay({
      key_id: config.payment.razorpay.keyId,
      key_secret: config.payment.razorpay.keySecret,
    });
  }
  return razorpayInstance;
}

/** Creates a payment order. amountInr is in rupees (converted to paise for Razorpay). */
async function createOrder({ amountInr, receipt, notes }) {
  const razorpay = getRazorpay();

  if (!razorpay) {
    logger.warn(`[DEV MODE][Payments] Simulated order created for Rs.${amountInr} (no RAZORPAY keys configured)`);
    return {
      provider: 'mock',
      orderId: `mock_order_${crypto.randomBytes(8).toString('hex')}`,
      amountInr,
      currency: 'INR',
      status: 'created',
    };
  }

  try {
    const order = await razorpay.orders.create({
      amount: Math.round(amountInr * 100),
      currency: 'INR',
      receipt,
      notes,
    });
    return { provider: 'razorpay', orderId: order.id, amountInr, currency: 'INR', status: order.status, razorpayKeyId: config.payment.razorpay.keyId };
  } catch (err) {
    logger.error('Razorpay order creation failed:', err.message);
    const wrapped = new Error('PAYMENT_ORDER_FAILED');
    wrapped.cause = err;
    throw wrapped;
  }
}

/** Verifies the checkout signature Razorpay returns to the frontend after payment. */
function verifySignature({ orderId, paymentId, signature }) {
  if (config.payment.provider !== 'razorpay') return true; // mock mode: nothing to verify cryptographically
  const expected = crypto
    .createHmac('sha256', config.payment.razorpay.keySecret)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');
  return expected === signature;
}

/** Simulates a successful mock payment result (dev mode only). */
function simulateMockPayment(orderId) {
  return {
    provider: 'mock',
    paymentId: `mock_pay_${crypto.randomBytes(8).toString('hex')}`,
    orderId,
    status: 'success',
  };
}

module.exports = { createOrder, verifySignature, simulateMockPayment, isConfigured: () => config.payment.isConfigured };
