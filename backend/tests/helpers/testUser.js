const crypto = require('crypto');
const request = require('supertest');
const app = require('../../src/app');
const prisma = require('../../src/utils/prisma');
const { signAccessToken } = require('../../src/middleware/auth');

const created = [];

/** A signed-in client for a new account. Extra fields override the account's own. */
async function createClient(overrides = {}) {
  const user = await prisma.user.create({
    data: {
      fullName: 'Test Traveller',
      email: `${crypto.randomUUID()}@example.com`,
      passwordHash: 'unused',
      isEmailVerified: true,
      preferences: { create: {} },
      ...overrides,
    },
  });
  created.push(user.id);
  const auth = `Bearer ${signAccessToken(user)}`;
  const send = (method) => (path, body) => request(app)[method](`/api${path}`).set('Authorization', auth).send(body);
  return { user, get: send('get'), post: send('post'), put: send('put'), patch: send('patch'), delete: send('delete') };
}

async function cleanUp() {
  await prisma.user.deleteMany({ where: { id: { in: created } } });
  await prisma.$disconnect();
}

module.exports = { createClient, cleanUp };
