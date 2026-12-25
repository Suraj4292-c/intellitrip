const { PrismaClient } = require('@prisma/client');

// One client per process, so connections are not used up.
module.exports = new PrismaClient({ log: ['error', 'warn'] });
