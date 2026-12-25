/** Runs during every deployment: applies new migrations, then adds any missing guides. */
require('dotenv').config();
const { execFileSync } = require('child_process');
const path = require('path');

if (!process.env.DATABASE_URL) {
  console.warn('DATABASE_URL is not set, so the database step is skipped. The site will need it to work.');
  process.exit(0);
}

const run = (command, args, env) =>
  execFileSync(command, args, { cwd: path.join(__dirname, '..'), stdio: 'inherit', env: { ...process.env, ...env } });

// Migrations need a direct connection; hosts such as Neon also hand out a pooled one.
const direct = process.env.DATABASE_URL_UNPOOLED || process.env.POSTGRES_URL_NON_POOLING || process.env.DATABASE_URL;
run('npx', ['prisma', 'migrate', 'deploy'], { DATABASE_URL: direct });
run('node', ['prisma/seed.js'], { DATABASE_URL: direct });
