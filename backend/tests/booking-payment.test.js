const request = require('supertest');
const app = require('../src/app');
const prisma = require('../src/utils/prisma');
const { createAuthedUser } = require('./helpers/testUser');

let authedUser;

beforeAll(async () => {
  authedUser = await createAuthedUser();
});

afterAll(async () => {
  await prisma.payment.deleteMany({ where: { userId: authedUser.user.id } });
  await prisma.booking.deleteMany({ where: { userId: authedUser.user.id } });
  await prisma.user.delete({ where: { id: authedUser.user.id } });
  await prisma.$disconnect();
});

describe('Booking provider abstraction (DEVELOPMENT MODE mock providers)', () => {
  let searchResult;
  let bookingId;

  test('POST /api/bookings/search returns clearly-labelled mock flight results', async () => {
    const res = await request(app)
      .post('/api/bookings/search')
      .set('Authorization', `Bearer ${authedUser.token}`)
      .send({ category: 'FLIGHT', origin: 'DEL', destination: 'GOI', departureDate: '2026-12-10', adults: 2 });

    expect(res.status).toBe(200);
    expect(res.body.data.provider).toBe('mock');
    expect(res.body.data.results.length).toBeGreaterThan(0);
    searchResult = res.body.data.results[0];
  });

  test('POST /api/bookings creates a PENDING booking from a selected search result', async () => {
    const res = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${authedUser.token}`)
      .send({ category: 'FLIGHT', provider: 'mock', selectedResult: searchResult, quantity: 2 });

    expect(res.status).toBe(201);
    expect(res.body.data.booking.status).toBe('PENDING');
    expect(res.body.data.booking.totalAmountInr).toBe(searchResult.priceInr * 2);
    bookingId = res.body.data.booking.id;
  });

  test('GET /api/bookings/:id returns the booking with items', async () => {
    const res = await request(app).get(`/api/bookings/${bookingId}`).set('Authorization', `Bearer ${authedUser.token}`);
    expect(res.status).toBe(200);
    expect(res.body.data.booking.items.length).toBe(1);
  });

  global.__bookingId = null;
  test('save bookingId for payment tests', () => {
    global.__bookingId = bookingId;
    expect(bookingId).toBeDefined();
  });
});

describe('UPI Payment flow (DEVELOPMENT MODE mock provider)', () => {
  let paymentRecordId;

  test('POST /api/payments/initiate creates a simulated order (no RAZORPAY keys in test env)', async () => {
    const res = await request(app)
      .post('/api/payments/initiate')
      .set('Authorization', `Bearer ${authedUser.token}`)
      .send({ bookingId: global.__bookingId, method: 'UPI', upiApp: 'gpay' });

    expect(res.status).toBe(201);
    expect(res.body.data.checkoutMode).toBe('mock');
    expect(res.body.data.order.provider).toBe('mock');
    paymentRecordId = res.body.data.payment.id;
  });

  test('POST /api/payments/mock-complete confirms the booking on simulated success', async () => {
    const res = await request(app)
      .post('/api/payments/mock-complete')
      .set('Authorization', `Bearer ${authedUser.token}`)
      .send({ paymentRecordId, outcome: 'success' });

    expect(res.status).toBe(200);
    expect(res.body.data.payment.status).toBe('SUCCESS');

    const booking = await prisma.booking.findUnique({ where: { id: global.__bookingId } });
    expect(booking.status).toBe('CONFIRMED');
  });
});
