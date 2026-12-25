const request = require('supertest');
require('./helpers/otpCapture');
const { getLastEmailOtp, getLastSmsOtp } = require('./helpers/otpCapture');
const app = require('../src/app');
const prisma = require('../src/utils/prisma');

const unique = Date.now();
const testUser = {
  fullName: 'Test Traveler',
  email: `test.user.${unique}@intellitrip.dev`,
  mobile: `+9199999${String(unique).slice(-5)}`,
  password: 'Passw0rd1',
  confirmPassword: 'Passw0rd1',
};

afterAll(async () => {
  await prisma.user.deleteMany({ where: { email: testUser.email } });
  await prisma.$disconnect();
});

describe('Auth flow', () => {
  test('POST /api/auth/register creates a user and sends OTPs', async () => {
    const res = await request(app).post('/api/auth/register').send(testUser);
    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.email).toBe(testUser.email);
    expect(res.body.data.user.passwordHash).toBeUndefined();
  });

  test('rejects mismatched passwords', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ ...testUser, email: `other.${unique}@intellitrip.dev`, confirmPassword: 'Different1' });
    expect(res.status).toBe(400);
  });

  test('POST /api/auth/verify-otp verifies email with the captured dev-mode OTP', async () => {
    const code = getLastEmailOtp();
    expect(code).toBeDefined();
    const res = await request(app)
      .post('/api/auth/verify-otp')
      .send({ destination: testUser.email, channel: 'EMAIL', code });
    expect(res.status).toBe(200);
    expect(res.body.data.user.isEmailVerified).toBe(true);
  });

  test('rejects an incorrect OTP', async () => {
    const res = await request(app)
      .post('/api/auth/verify-otp')
      .send({ destination: testUser.mobile, channel: 'MOBILE', code: '000000' });
    expect(res.status).toBe(400);
  });

  test('verifies mobile with the captured dev-mode OTP', async () => {
    const code = getLastSmsOtp();
    const res = await request(app)
      .post('/api/auth/verify-otp')
      .send({ destination: testUser.mobile, channel: 'MOBILE', code });
    expect(res.status).toBe(200);
    expect(res.body.data.user.isMobileVerified).toBe(true);
  });

  test('POST /api/auth/login succeeds with correct credentials', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ identifier: testUser.email, password: testUser.password });
    expect(res.status).toBe(200);
    expect(res.body.data.accessToken).toBeDefined();
  });

  test('POST /api/auth/login rejects wrong password', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ identifier: testUser.email, password: 'WrongPass1' });
    expect(res.status).toBe(401);
  });

  test('GET /api/auth/me requires a valid JWT', async () => {
    const login = await request(app).post('/api/auth/login').send({ identifier: testUser.email, password: testUser.password });
    const token = login.body.data.accessToken;

    const unauthorized = await request(app).get('/api/auth/me');
    expect(unauthorized.status).toBe(401);

    const res = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.data.user.email).toBe(testUser.email);
  });
});
