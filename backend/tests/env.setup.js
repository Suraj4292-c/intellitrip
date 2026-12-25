/* Settings for the test run. Tests write to their own database, never to the one in .env. */
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_jwt_secret';
process.env.BCRYPT_SALT_ROUNDS = '4';
process.env.RATE_LIMIT_MAX = '100000';
process.env.DATABASE_URL = process.env.TEST_DATABASE_URL || 'postgresql://intellitrip:local@localhost:5432/intellitrip_test';
process.env.GEMINI_API_KEY = 'test';
process.env.SMTP_USER = 'sender@example.com';
process.env.SMTP_PASS = 'test';
process.env.PREMIUM_EMAILS = 'vip@example.com, Other.Vip@Example.com';
process.env.ADMIN_EMAILS = 'boss@example.com';
process.env.RAZORPAY_KEY_ID = 'rzp_test';
process.env.RAZORPAY_KEY_SECRET = 'razorpay_test_secret';
process.env.PREMIUM_PRICE_INR = '499';
