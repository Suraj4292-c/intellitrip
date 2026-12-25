const prisma = require('../utils/prisma');
const ApiError = require('../utils/ApiError');
const { generateOtp, hashOtp, verifyOtpHash, otpExpiryDate } = require('../utils/otp');
const { sendEmail } = require('../integrations/emailProvider');
const { sendSms } = require('../integrations/smsProvider');

const MAX_ATTEMPTS = 5;

/** Issues and delivers a fresh OTP for the given channel/destination. */
async function issueOtp({ userId, channel, destination, purpose = 'REGISTRATION' }) {
  const code = generateOtp();
  const codeHash = await hashOtp(code);

  await prisma.otpVerification.create({
    data: {
      userId: userId || null,
      channel,
      purpose,
      destination,
      codeHash,
      expiresAt: otpExpiryDate(),
    },
  });

  if (channel === 'EMAIL') {
    await sendEmail({
      to: destination,
      subject: 'Your IntelliTrip verification code',
      html: `<p>Your IntelliTrip verification code is <b>${code}</b>. It expires in 10 minutes.</p>`,
      text: `Your IntelliTrip verification code is ${code}. It expires in 10 minutes.`,
    });
  } else {
    await sendSms({
      to: destination,
      body: `Your IntelliTrip verification code is ${code}. It expires in 10 minutes.`,
    });
  }

  return { destination, channel, expiresInMinutes: 10 };
}

/** Verifies the most recent unconsumed OTP for a destination/channel. */
async function verifyOtp({ destination, channel, code, purpose = 'REGISTRATION' }) {
  const record = await prisma.otpVerification.findFirst({
    where: { destination, channel, purpose, consumedAt: null },
    orderBy: { createdAt: 'desc' },
  });

  if (!record) throw ApiError.badRequest('No pending verification code found. Please request a new one.');
  if (record.expiresAt < new Date()) throw ApiError.badRequest('This verification code has expired. Please request a new one.');
  if (record.attempts >= MAX_ATTEMPTS) throw ApiError.badRequest('Too many incorrect attempts. Please request a new code.');

  const isValid = await verifyOtpHash(code, record.codeHash);
  if (!isValid) {
    await prisma.otpVerification.update({ where: { id: record.id }, data: { attempts: { increment: 1 } } });
    throw ApiError.badRequest('Incorrect verification code.');
  }

  await prisma.otpVerification.update({ where: { id: record.id }, data: { consumedAt: new Date() } });
  return true;
}

module.exports = { issueOtp, verifyOtp };
