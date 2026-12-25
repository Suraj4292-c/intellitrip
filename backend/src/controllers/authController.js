const jwt = require('jsonwebtoken');
const authService = require('../services/authService');
const otpService = require('../services/otpService');
const config = require('../config/env');
const ApiError = require('../utils/ApiError');
const prisma = require('../utils/prisma');
const { signAccessToken } = require('../middleware/auth');

async function register(req, res) {
  const user = await authService.registerUser(req.body);

  // Automatically trigger both OTPs so the frontend can move straight to
  // the "verify your email & mobile" screen.
  await otpService.issueOtp({ userId: user.id, channel: 'EMAIL', destination: user.email, purpose: 'REGISTRATION' });
  await otpService.issueOtp({ userId: user.id, channel: 'MOBILE', destination: user.mobile, purpose: 'REGISTRATION' });

  res.status(201).json({
    success: true,
    message: 'Account created. Verification codes sent to your email and mobile.',
    data: { user },
  });
}

async function sendEmailOtp(req, res) {
  const { email, purpose } = req.body;
  const result = await otpService.issueOtp({ channel: 'EMAIL', destination: email, purpose: purpose || 'REGISTRATION' });
  res.json({ success: true, message: 'OTP sent to email', data: result });
}

async function sendMobileOtp(req, res) {
  const { mobile, purpose } = req.body;
  const result = await otpService.issueOtp({ channel: 'MOBILE', destination: mobile, purpose: purpose || 'REGISTRATION' });
  res.json({ success: true, message: 'OTP sent to mobile', data: result });
}

async function verifyOtp(req, res) {
  const { destination, channel, code, purpose } = req.body;
  await otpService.verifyOtp({ destination, channel, code, purpose: purpose || 'REGISTRATION' });
  const user = await authService.markVerified({ destination, channel });

  let tokens = null;
  if (user) {
    tokens = { accessToken: signAccessToken(user) };
  }

  res.json({
    success: true,
    message: `${channel === 'EMAIL' ? 'Email' : 'Mobile number'} verified successfully`,
    data: { user: user ? authService.toSafeUser(user) : null, ...tokens },
  });
}

async function login(req, res) {
  const result = await authService.loginUser(req.body);
  res.json({ success: true, message: 'Login successful', data: result });
}

async function logout(req, res) {
  // Stateless JWT: logout is handled client-side by discarding the token.
  // Endpoint kept for API completeness / future token-blacklist support.
  res.json({ success: true, message: 'Logged out successfully' });
}

async function me(req, res) {
  const user = await prisma.user.findUnique({
    where: { id: req.user.id },
    include: { preferences: true },
  });
  if (!user) throw ApiError.notFound('User not found');
  res.json({ success: true, data: { user: authService.toSafeUser(user) } });
}

module.exports = { register, sendEmailOtp, sendMobileOtp, verifyOtp, login, logout, me };
