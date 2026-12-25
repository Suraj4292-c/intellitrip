/* Ensures sane defaults exist before any module reads process.env, so the
 * test suite works even if backend/.env hasn't been created yet (CI, fresh
 * checkout). A real PostgreSQL instance is still required for DB-backed
 * tests - see README.md "Testing" section. */
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'test_jwt_secret';
process.env.JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'test_jwt_refresh_secret';
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL || process.env.DATABASE_URL || 'postgresql://intellitrip:intellitrip_dev_password@localhost:5432/intellitrip?schema=public';
// Leave GEMINI/MAPS/WEATHER/PAYMENT keys unset in tests on purpose so the
// suite exercises the DEVELOPMENT MODE fallbacks deterministically.
