const crypto = require('crypto');
const axios = require('axios');
const config = require('../config/env');

/** Creates a Razorpay order. Razorpay counts in paise. */
async function createOrder({ amountInr, receipt }) {
  const { keyId, keySecret } = config.razorpay;
  const { data } = await axios.post(
    'https://api.razorpay.com/v1/orders',
    { amount: amountInr * 100, currency: 'INR', receipt },
    { auth: { username: keyId, password: keySecret }, timeout: 10000 }
  );
  return data;
}

function isSignatureValid({ orderId, paymentId, signature }) {
  const expected = crypto.createHmac('sha256', config.razorpay.keySecret).update(`${orderId}|${paymentId}`).digest();
  const given = Buffer.from(signature, 'hex');
  return given.length === expected.length && crypto.timingSafeEqual(given, expected);
}

module.exports = { createOrder, isSignatureValid };
