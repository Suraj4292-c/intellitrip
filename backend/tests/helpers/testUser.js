const request = require('supertest');
const bcrypt = require('bcryptjs');
const prisma = require('../../src/utils/prisma');
const { signAccessToken } = require('../../src/middleware/auth');

/** Creates a fully-verified user directly via Prisma (bypassing OTP) and
 * returns { user, token } for use as an authenticated test client. */
async function createAuthedUser(overrides = {}) {
  const unique = Date.now() + Math.floor(Math.random() * 10000);
  const passwordHash = await bcrypt.hash('Passw0rd1', 4);
  const user = await prisma.user.create({
    data: {
      fullName: 'Test User',
      email: `authed.${unique}@intellitrip.dev`,
      mobile: `+9198765${String(unique).slice(-5)}`,
      passwordHash,
      isEmailVerified: true,
      isMobileVerified: true,
      preferences: { create: {} },
      ...overrides,
    },
  });
  const token = signAccessToken(user);
  return { user, token };
}

module.exports = { createAuthedUser };
