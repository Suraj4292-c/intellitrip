const bcrypt = require('bcryptjs');
const prisma = require('../utils/prisma');
const config = require('../config/env');
const ApiError = require('../utils/ApiError');
const { planFor, roleFor } = require('./plans');

/** The account as the browser may see it. */
function toSafeUser(user) {
  const { passwordHash, tokenVersion, isPremium, ...safe } = user;
  return { ...safe, role: roleFor(user), plan: planFor(user) };
}

const hashPassword = (password) => bcrypt.hash(password, config.auth.bcryptRounds);

async function registerUser({ fullName, email, mobile, password }) {
  const existing = await prisma.user.findFirst({ where: { OR: [{ email }, ...(mobile ? [{ mobile }] : [])] } });
  if (existing?.email === email) {
    throw ApiError.conflict('An account with this email already exists. Log in, or reset the password if you forgot it.');
  }
  if (existing) throw ApiError.conflict('An account with this mobile number already exists.');

  return prisma.user.create({
    data: { fullName, email, mobile: mobile || null, passwordHash: await hashPassword(password), preferences: { create: {} } },
    include: { preferences: true },
  });
}

async function loginUser({ identifier, password }) {
  const user = await prisma.user.findFirst({ where: { OR: [{ email: identifier.toLowerCase() }, { mobile: identifier }] }, include: { preferences: true } });
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    throw ApiError.unauthorized('That email or mobile number and password do not match.');
  }
  if (!user.isActive) throw ApiError.forbidden('This account has been deactivated.');
  return user;
}

const markVerified = (id, channel) =>
  prisma.user.update({ where: { id }, data: channel === 'EMAIL' ? { isEmailVerified: true } : { isMobileVerified: true }, include: { preferences: true } });

/** Sets a new password after an emailed code, and signs out every existing session. */
const resetPassword = async (id, password) =>
  prisma.user.update({
    where: { id },
    data: { passwordHash: await hashPassword(password), isEmailVerified: true, tokenVersion: { increment: 1 } },
    include: { preferences: true },
  });

module.exports = { registerUser, loginUser, markVerified, resetPassword, toSafeUser };
