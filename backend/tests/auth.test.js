jest.mock('../src/integrations/email', () => ({ sendEmail: jest.fn() }));

const crypto = require('crypto');
const request = require('supertest');
const app = require('../src/app');
const prisma = require('../src/utils/prisma');
const { sendEmail } = require('../src/integrations/email');

const post = (path, body, token) => {
  const req = request(app).post(`/api/auth${path}`);
  return (token ? req.set('Authorization', `Bearer ${token}`) : req).send(body);
};
const lastCode = () => sendEmail.mock.calls.at(-1)[0].text.match(/\d{6}/)[0];
const wrongCode = () => (lastCode() === '000000' ? '111111' : '000000');
const newEmail = () => `${crypto.randomUUID()}@example.com`;
const register = (email, extra) => post('/register', { fullName: 'Asha Rao', email, password: 'Passw0rd1', ...extra });

beforeEach(async () => {
  sendEmail.mockReset();
  await prisma.user.deleteMany();
  await prisma.otpVerification.deleteMany();
});
afterAll(() => prisma.$disconnect());

test('signing up logs in, sends a code and never returns the password hash', async () => {
  const res = await register(newEmail());
  expect(res.status).toBe(201);
  expect(res.body.data.codeSent).toBe(true);
  expect(res.body.data.user).toMatchObject({ isEmailVerified: false, plan: { tier: 'FREE' } });
  expect(JSON.stringify(res.body)).not.toMatch(/passwordHash|tokenVersion/);
});

test('sign-up still works when the email cannot be sent', async () => {
  sendEmail.mockRejectedValue(new Error('smtp down'));
  const res = await register(newEmail());
  expect(res.status).toBe(201);
  expect(res.body.data.codeSent).toBe(false);
});

test('two accounts without a mobile number can exist', async () => {
  expect((await register(newEmail(), { mobile: '' })).status).toBe(201);
  expect((await register(newEmail(), { mobile: '' })).status).toBe(201);
});

test('a listed address gets Premium only after it is verified', async () => {
  const { body } = await register('VIP@example.com');
  const token = body.data.accessToken;
  expect(body.data.user.plan.tier).toBe('FREE');

  expect((await post('/verify-code', { channel: 'EMAIL', code: wrongCode() }, token)).status).toBe(400);
  const verified = await post('/verify-code', { channel: 'EMAIL', code: lastCode() }, token);
  expect(verified.body.data.user.plan).toMatchObject({ tier: 'PREMIUM', aiPerDay: null });

  const login = await post('/login', { identifier: 'vip@example.com', password: 'Passw0rd1' });
  expect(login.body.data.user.plan.tier).toBe('PREMIUM');
});

test('verifying any other address does not give Premium', async () => {
  const { body } = await register(newEmail());
  const verified = await post('/verify-code', { channel: 'EMAIL', code: lastCode() }, body.data.accessToken);
  expect(verified.body.data.user).toMatchObject({ isEmailVerified: true, plan: { tier: 'FREE' } });
});

test('nobody can grant themselves Premium or the admin role', async () => {
  const { body } = await register(newEmail(), { isPremium: true, role: 'ADMIN', isEmailVerified: true });
  expect(body.data.user).toMatchObject({ role: 'TRAVELER', isEmailVerified: false, plan: { tier: 'FREE' } });
  const profile = await request(app)
    .put('/api/users/profile')
    .set('Authorization', `Bearer ${body.data.accessToken}`)
    .send({ fullName: 'Asha R', isPremium: true, role: 'ADMIN', email: 'vip@example.com', isEmailVerified: true });
  expect(profile.body.data.user).toMatchObject({ fullName: 'Asha R', role: 'TRAVELER', isEmailVerified: false, plan: { tier: 'FREE' } });
  expect(profile.body.data.user.email).toBe(body.data.user.email);
});

test('a code stops working after five wrong attempts', async () => {
  const { body } = await register(newEmail());
  const token = body.data.accessToken;
  for (let i = 0; i < 5; i += 1) await post('/verify-code', { channel: 'EMAIL', code: wrongCode() }, token);
  expect((await post('/verify-code', { channel: 'EMAIL', code: lastCode() }, token)).status).toBe(400);
});

test('resetting a password signs out old sessions', async () => {
  const email = newEmail();
  const oldToken = (await register(email)).body.data.accessToken;
  await post('/forgot-password', { email });
  const reset = await post('/reset-password', { email, code: lastCode(), password: 'NewPassw0rd' });
  expect(reset.status).toBe(200);

  const me = (token) => request(app).get('/api/auth/me').set('Authorization', `Bearer ${token}`);
  expect((await me(oldToken)).status).toBe(401);
  expect((await me(reset.body.data.accessToken)).status).toBe(200);
  expect((await post('/login', { identifier: email, password: 'Passw0rd1' })).status).toBe(401);
  expect((await post('/login', { identifier: email, password: 'NewPassw0rd' })).status).toBe(200);
});

test('a sign-up code cannot be used to reset a password', async () => {
  const email = newEmail();
  await register(email);
  expect((await post('/reset-password', { email, code: lastCode(), password: 'NewPassw0rd' })).status).toBe(400);
});

test('asking for a reset does not reveal whether an account exists', async () => {
  const email = newEmail();
  await register(email);
  const known = await post('/forgot-password', { email });
  const unknown = await post('/forgot-password', { email: newEmail() });
  expect(known.body).toEqual(unknown.body);
});
