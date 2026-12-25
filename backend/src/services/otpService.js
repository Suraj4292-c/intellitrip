const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const prisma = require('../utils/prisma');
const config = require('../config/env');
const logger = require('../utils/logger');
const ApiError = require('../utils/ApiError');
const { sendEmail } = require('../integrations/email');
const { sendSms } = require('../integrations/sms');

const MAX_ATTEMPTS = 5;
const MAX_CODES_PER_HOUR = 5;

const SUBJECTS = {
  REGISTRATION: 'Your IntelliTrip verification code',
  PASSWORD_RESET: 'Reset your IntelliTrip password',
};

/** Creates a code, stores its hash and delivers it. The code itself is never logged. */
async function issueOtp({ user, channel, purpose = 'REGISTRATION' }) {
  const destination = channel === 'EMAIL' ? user.email : user.mobile;

  const recent = await prisma.otpVerification.count({
    where: { destination, channel, createdAt: { gte: new Date(Date.now() - 3600000) } },
  });
  if (recent >= MAX_CODES_PER_HOUR) throw ApiError.tooMany('Too many codes requested. Wait an hour, then try again.');

  const code = crypto.randomInt(0, 1000000).toString().padStart(6, '0');
  const minutes = config.auth.otpExpiryMinutes;
  await prisma.otpVerification.create({
    data: {
      userId: user.id,
      channel,
      purpose,
      destination,
      codeHash: await bcrypt.hash(code, config.auth.bcryptRounds),
      expiresAt: new Date(Date.now() + minutes * 60000),
    },
  });

  const note = `It expires in ${minutes} minutes. If you did not ask for it, you can ignore this message.`;
  const text = `Your IntelliTrip code is ${code}. ${note}`;
  try {
    if (channel === 'EMAIL') {
      const html = `<p>Your IntelliTrip code is</p><p style="font-size:28px;font-weight:700;letter-spacing:4px">${code}</p><p>${note}</p>`;
      await sendEmail({ to: destination, subject: SUBJECTS[purpose], text, html });
    } else {
      await sendSms({ to: destination, body: text });
    }
  } catch (err) {
    logger.error(`Sending a ${channel} code failed: ${err.message}`);
    throw ApiError.serviceUnavailable('The code could not be sent. Try again in a few minutes.');
  }
}

/** Checks the newest unused code. Each check spends one attempt, even when several arrive at once. */
async function verifyOtp({ destination, channel, code, purpose = 'REGISTRATION' }) {
  const record = await prisma.otpVerification.findFirst({
    where: { destination, channel, purpose, consumedAt: null, expiresAt: { gt: new Date() } },
    orderBy: { createdAt: 'desc' },
  });
  if (!record) throw ApiError.badRequest('That code has expired. Request a new one.');

  const { count } = await prisma.otpVerification.updateMany({
    where: { id: record.id, consumedAt: null, attempts: { lt: MAX_ATTEMPTS } },
    data: { attempts: { increment: 1 } },
  });
  if (!count) throw ApiError.badRequest('Too many incorrect attempts. Request a new code.');
  if (!(await bcrypt.compare(code, record.codeHash))) throw ApiError.badRequest('That code is not correct.');

  const consumed = await prisma.otpVerification.updateMany({
    where: { id: record.id, consumedAt: null },
    data: { consumedAt: new Date() },
  });
  if (!consumed.count) throw ApiError.badRequest('That code has already been used.');
}

module.exports = { issueOtp, verifyOtp };
