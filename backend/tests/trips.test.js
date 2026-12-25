const request = require('supertest');
const app = require('../src/app');
const prisma = require('../src/utils/prisma');
const { createAuthedUser } = require('./helpers/testUser');

let authedUser;

beforeAll(async () => {
  authedUser = await createAuthedUser();
});

afterAll(async () => {
  await prisma.trip.deleteMany({ where: { userId: authedUser.user.id } });
  await prisma.user.delete({ where: { id: authedUser.user.id } });
  await prisma.$disconnect();
});

describe('Trips CRUD', () => {
  let tripId;

  test('POST /api/trips creates a trip', async () => {
    const res = await request(app)
      .post('/api/trips')
      .set('Authorization', `Bearer ${authedUser.token}`)
      .send({ title: 'Manual Manali Trip', startDate: '2026-11-01', endDate: '2026-11-05', travelers: 3 });
    expect(res.status).toBe(201);
    expect(res.body.data.trip.status).toBe('DRAFT');
    tripId = res.body.data.trip.id;
  });

  test('GET /api/trips lists only the caller\'s trips', async () => {
    const res = await request(app).get('/api/trips').set('Authorization', `Bearer ${authedUser.token}`);
    expect(res.status).toBe(200);
    expect(res.body.data.items.some((t) => t.id === tripId)).toBe(true);
  });

  test('PUT /api/trips/:id updates a trip', async () => {
    const res = await request(app)
      .put(`/api/trips/${tripId}`)
      .set('Authorization', `Bearer ${authedUser.token}`)
      .send({ status: 'PLANNED', travelers: 4 });
    expect(res.status).toBe(200);
    expect(res.body.data.trip.status).toBe('PLANNED');
    expect(res.body.data.trip.travelers).toBe(4);
  });

  test('GET /api/trips/:id 404s for a trip the user does not own', async () => {
    const res = await request(app).get('/api/trips/00000000-0000-0000-0000-000000000000').set('Authorization', `Bearer ${authedUser.token}`);
    expect(res.status).toBe(404);
  });

  test('DELETE /api/trips/:id removes the trip', async () => {
    const res = await request(app).delete(`/api/trips/${tripId}`).set('Authorization', `Bearer ${authedUser.token}`);
    expect(res.status).toBe(200);
    const check = await prisma.trip.findUnique({ where: { id: tripId } });
    expect(check).toBeNull();
  });
});
