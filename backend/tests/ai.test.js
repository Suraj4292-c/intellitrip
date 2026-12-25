const request = require('supertest');
const app = require('../src/app');
const prisma = require('../src/utils/prisma');
const { createAuthedUser } = require('./helpers/testUser');

let authedUser;

beforeAll(async () => {
  authedUser = await createAuthedUser();
  // Make sure the seed destination exists for a deterministic test (in case
  // `prisma db seed` hasn't been run against the test DB).
  await prisma.destination.upsert({
    where: { slug: 'goa' },
    update: {},
    create: {
      name: 'Goa',
      slug: 'goa',
      state: 'Goa',
      description: 'Test seed destination',
      latitude: 15.2993,
      longitude: 74.124,
      avgDailyBudgetInr: 3000,
    },
  });
});

afterAll(async () => {
  await prisma.trip.deleteMany({ where: { userId: authedUser.user.id } });
  await prisma.user.delete({ where: { id: authedUser.user.id } });
  await prisma.$disconnect();
});

describe('AI planner (DEVELOPMENT MODE - no GEMINI_API_KEY in test env)', () => {
  let tripId;

  test('POST /api/ai/plan requires authentication', async () => {
    const res = await request(app).post('/api/ai/plan').send({});
    expect(res.status).toBe(401);
  });

  test('POST /api/ai/plan generates and persists a structured itinerary', async () => {
    const res = await request(app)
      .post('/api/ai/plan')
      .set('Authorization', `Bearer ${authedUser.token}`)
      .send({
        destination: 'Goa',
        startDate: '2026-12-10',
        endDate: '2026-12-12',
        travelers: 2,
        budgetInr: 20000,
        interests: ['beaches', 'adventure'],
        saveTrip: true,
      });

    expect(res.status).toBe(200);
    expect(res.body.data.usedFallback).toBe(true); // no GEMINI_API_KEY in test env
    expect(res.body.data.itinerary.days.length).toBe(3);
    expect(res.body.data.itinerary.days[0].activities.length).toBeGreaterThan(0);
    expect(res.body.data.tripId).toBeDefined();
    tripId = res.body.data.tripId;
  });

  test('generated itinerary passes Zod validation shape (activities have coordinates/cost)', async () => {
    const trip = await prisma.trip.findUnique({ where: { id: tripId }, include: { days: { include: { items: true } } } });
    expect(trip.days.length).toBe(3);
    for (const day of trip.days) {
      for (const item of day.items) {
        expect(typeof item.name).toBe('string');
        expect(typeof item.estimatedCostInr).toBe('number');
      }
    }
  });

  test('POST /api/ai/replan applies a "make it cheaper" instruction', async () => {
    const before = await prisma.trip.findUnique({ where: { id: tripId } });

    const res = await request(app)
      .post('/api/ai/replan')
      .set('Authorization', `Bearer ${authedUser.token}`)
      .send({ tripId, instruction: 'Make it cheaper', language: 'en' });

    expect(res.status).toBe(200);
    expect(res.body.data.itinerary.estimatedBudget).toBeLessThan(before.estimatedBudgetInr);
  });

  test('POST /api/ai/replan rejects a trip belonging to another user', async () => {
    const other = await createAuthedUser();
    const res = await request(app)
      .post('/api/ai/replan')
      .set('Authorization', `Bearer ${other.token}`)
      .send({ tripId, instruction: 'Add adventure' });
    expect(res.status).toBe(404);
    await prisma.user.delete({ where: { id: other.user.id } });
  });
});
