const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const config = require('../config/env');

/** Generates a numeric OTP string of the configured length. */
function generateOtp() {
  const length = config.auth.otpLength;
  const min = 10 ** (length - 1);
  const max = 10 ** length - 1;
  const code = crypto.randomInt(min, max + 1).toString();
  return code;
}

async function hashOtp(code) {
  return bcrypt.hash(code, config.auth.bcryptSaltRounds);
}

async function verifyOtpHash(code, hash) {
  return bcrypt.compare(code, hash);
}

function otpExpiryDate() {
  return new Date(Date.now() + config.auth.otpExpiryMinutes * 60 * 1000);
}

module.exports = { generateOtp, hashOtp, verifyOtpHash, otpExpiryDate };
