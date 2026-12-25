const request = require('supertest');
const app = require('../src/app');
const prisma = require('../src/utils/prisma');
const { createAuthedUser } = require('./helpers/testUser');

let authedUser;
let tripId;

beforeAll(async () => {
  authedUser = await createAuthedUser();
  const trip = await prisma.trip.create({
    data: {
      userId: authedUser.user.id,
      title: 'Expense Test Trip',
      startDate: new Date('2026-01-01'),
      endDate: new Date('2026-01-05'),
      travelers: 3,
      budgetInr: 10000,
      members: {
        create: [{ name: 'Alice' }, { name: 'Bob' }, { name: 'Carol' }],
      },
    },
    include: { members: true },
  });
  tripId = trip.id;
  global.__tripMembers = trip.members;
});

afterAll(async () => {
  await prisma.trip.deleteMany({ where: { userId: authedUser.user.id } });
  await prisma.user.delete({ where: { id: authedUser.user.id } });
  await prisma.$disconnect();
});

describe('Expense management', () => {
  test('equal split across trip members adds up to the total amount', async () => {
    const memberIds = global.__tripMembers.map((m) => m.id);
    const res = await request(app)
      .post('/api/expenses')
      .set('Authorization', `Bearer ${authedUser.token}`)
      .send({ tripId, category: 'FOOD', title: 'Dinner', amountInr: 900, splitType: 'EQUAL', splitMemberIds: memberIds });

    expect(res.status).toBe(201);
    const splits = res.body.data.expense.splits;
    expect(splits.length).toBe(3);
    const sum = splits.reduce((s, sp) => s + sp.shareAmountInr, 0);
    expect(sum).toBe(900);
    expect(splits[0].shareAmountInr).toBe(300);
  });

  test('custom split must sum to the total amount', async () => {
    const memberIds = global.__tripMembers.map((m) => m.id);
    const res = await request(app)
      .post('/api/expenses')
      .set('Authorization', `Bearer ${authedUser.token}`)
      .send({
        tripId,
        category: 'HOTEL',
        title: 'Hotel room',
        amountInr: 3000,
        splitType: 'CUSTOM',
        customSplits: [
          { tripMemberId: memberIds[0], shareAmountInr: 1000 },
          { tripMemberId: memberIds[1], shareAmountInr: 500 }, // deliberately wrong sum
        ],
      });
    expect(res.status).toBe(400);
  });

  test('GET /api/expenses/trip/:tripId/summary computes totals and remaining budget', async () => {
    const res = await request(app).get(`/api/expenses/trip/${tripId}/summary`).set('Authorization', `Bearer ${authedUser.token}`);
    expect(res.status).toBe(200);
    expect(res.body.data.totalSpentInr).toBe(900);
    expect(res.body.data.remainingBudgetInr).toBe(10000 - 900);
    expect(res.body.data.byCategory.FOOD).toBe(900);
  });
});
