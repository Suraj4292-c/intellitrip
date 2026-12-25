const bcrypt = require('bcryptjs');
const prisma = require('../utils/prisma');
const config = require('../config/env');
const ApiError = require('../utils/ApiError');
const { signAccessToken, signRefreshToken } = require('../middleware/auth');

function toSafeUser(user) {
  const { passwordHash, ...safe } = user;
  return safe;
}

async function registerUser({ fullName, email, mobile, password }) {
  const existing = await prisma.user.findFirst({ where: { OR: [{ email }, { mobile }] } });
  if (existing) {
    throw ApiError.conflict(
      existing.email === email ? 'An account with this email already exists' : 'An account with this mobile number already exists'
    );
  }

  const passwordHash = await bcrypt.hash(password, config.auth.bcryptSaltRounds);
  const user = await prisma.user.create({
    data: {
      fullName,
      email,
      mobile,
      passwordHash,
      preferences: { create: {} },
    },
  });
  return toSafeUser(user);
}

async function markVerified({ destination, channel }) {
  const field = channel === 'EMAIL' ? { email: destination } : { mobile: destination };
  const user = await prisma.user.findFirst({ where: field });
  if (!user) return null;

  const updateField = channel === 'EMAIL' ? { isEmailVerified: true } : { isMobileVerified: true };
  return prisma.user.update({ where: { id: user.id }, data: updateField });
}

async function loginUser({ identifier, password }) {
  const user = await prisma.user.findFirst({
    where: { OR: [{ email: identifier.toLowerCase() }, { mobile: identifier }] },
  });
  if (!user) throw ApiError.unauthorized('Invalid credentials');
  if (!user.isActive) throw ApiError.forbidden('This account has been deactivated');

  const isMatch = await bcrypt.compare(password, user.passwordHash);
  if (!isMatch) throw ApiError.unauthorized('Invalid credentials');

  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user);
  return { user: toSafeUser(user), accessToken, refreshToken };
}

module.exports = { registerUser, markVerified, loginUser, toSafeUser };
