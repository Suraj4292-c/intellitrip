const authService = require('../services/authService');
const otpService = require('../services/otpService');
const config = require('../config/env');
const logger = require('../utils/logger');
const ApiError = require('../utils/ApiError');
const prisma = require('../utils/prisma');
const { signAccessToken } = require('../middleware/auth');

const session = (user) => ({ user: authService.toSafeUser(user), accessToken: signAccessToken(user) });

async function register(req, res) {
  const user = await authService.registerUser(req.body);
  // The account exists either way; the verification page can send the code again.
  let codeSent = false;
  if (config.email.isConfigured) {
    try {
      await otpService.issueOtp({ user, channel: 'EMAIL' });
      codeSent = true;
    } catch (err) {
      logger.warn(`Sign-up code not sent: ${err.message}`);
    }
  }
  res.status(201).json({ success: true, message: 'Account created', data: { ...session(user), codeSent } });
}

async function sendCode(req, res) {
  const { channel } = req.body;
  const { user } = req;
  const isEmail = channel === 'EMAIL';
  if (isEmail ? user.isEmailVerified : user.isMobileVerified) throw ApiError.badRequest('This is already verified.');
  if (!isEmail && !user.mobile) throw ApiError.badRequest('Add a mobile number first.');
  if (!(isEmail ? config.email : config.sms).isConfigured) {
    throw ApiError.serviceUnavailable(`${isEmail ? 'Email' : 'Mobile'} verification is not available yet.`);
  }
  await otpService.issueOtp({ user, channel });
  res.json({ success: true, message: 'Code sent' });
}

async function verifyCode(req, res) {
  const { channel, code } = req.body;
  await otpService.verifyOtp({ destination: (channel === 'EMAIL' ? req.user.email : req.user.mobile) || '', channel, code });
  const user = await authService.markVerified(req.user.id, channel);
  res.json({ success: true, message: 'Verified', data: { user: authService.toSafeUser(user) } });
}

async function forgotPassword(req, res) {
  if (!config.email.isConfigured) throw ApiError.serviceUnavailable('Password reset by email is not available yet.');
  const user = await prisma.user.findUnique({ where: { email: req.body.email } });
  if (user?.isActive) {
    // Same answer whether or not the account exists, so the form cannot be used to look people up.
    try {
      await otpService.issueOtp({ user, channel: 'EMAIL', purpose: 'PASSWORD_RESET' });
    } catch (err) {
      logger.warn(`Reset code not sent: ${err.message}`);
    }
  }
  res.json({ success: true, message: 'If an account uses that email, a code is on its way.' });
}

async function resetPassword(req, res) {
  const { email, code, password } = req.body;
  await otpService.verifyOtp({ destination: email, channel: 'EMAIL', code, purpose: 'PASSWORD_RESET' });
  const account = await prisma.user.findUnique({ where: { email } });
  if (!account?.isActive) throw ApiError.forbidden('This account has been deactivated.');
  const user = await authService.resetPassword(account.id, password);
  res.json({ success: true, message: 'Password changed', data: session(user) });
}

async function login(req, res) {
  res.json({ success: true, message: 'Logged in', data: session(await authService.loginUser(req.body)) });
}

async function me(req, res) {
  res.json({ success: true, data: { user: authService.toSafeUser(req.user) } });
}

module.exports = { register, sendCode, verifyCode, forgotPassword, resetPassword, login, me };
