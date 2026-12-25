const { PrismaClient } = require('@prisma/client');
const config = require('../config/env');

// Reuse a single PrismaClient instance across the app (and across hot
// reloads in dev) to avoid exhausting Postgres connections.
const globalForPrisma = globalThis;

const prisma =
  globalForPrisma.__intellitripPrisma ||
  new PrismaClient({
    log: config.isProduction ? ['error', 'warn'] : ['error', 'warn'],
  });

if (!config.isProduction) {
  globalForPrisma.__intellitripPrisma = prisma;
}

module.exports = prisma;
