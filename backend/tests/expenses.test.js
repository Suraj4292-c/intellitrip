const { createClient, cleanUp } = require('./helpers/testUser');

afterAll(cleanUp);

async function tripWith(client, names, budgetInr) {
  const { id } = (await client.post('/trips', { title: 'T', startDate: '2027-01-05', endDate: '2027-01-07', budgetInr })).body.data.trip;
  const members = [];
  for (const name of names) members.push((await client.post(`/trips/${id}/members`, { name })).body.data.member.id);
  return { id, members };
}

test('an amount that does not divide evenly still adds up', async () => {
  const client = await createClient();
  const { id } = await tripWith(client, ['Ravi', 'Meena']);
  const res = await client.post('/expenses', { tripId: id, title: 'Tea', amountInr: 100 });
  expect(res.status).toBe(201);
  expect(res.body.data.expense.splits.map((s) => s.shareAmountInr).sort()).toEqual([33, 33, 34]);
});

test('balances show who owes whom, and settling a share clears it', async () => {
  const client = await createClient();
  const { id, members } = await tripWith(client, ['Ravi', 'Meena'], 5000);
  await client.post('/expenses', { tripId: id, title: 'Hotel', category: 'HOTEL', amountInr: 3000 });
  const lunch = await client.post('/expenses', { tripId: id, title: 'Lunch', category: 'FOOD', amountInr: 600, paidBy: members[0], splitBetween: ['me', members[0]] });

  const summary = async () => (await client.get(`/expenses/trip/${id}/summary`)).body.data;
  const balances = (s) => s.people.map((p) => p.balanceInr);
  const before = await summary();
  expect(before).toMatchObject({ totalSpentInr: 3600, remainingBudgetInr: 1400, byCategory: { HOTEL: 3000, FOOD: 600 } });
  expect(balances(before)).toEqual([1700, -700, -1000]);

  const mine = lunch.body.data.expense.splits.find((s) => s.userId);
  await client.patch(`/expenses/splits/${mine.id}`, { isSettled: true });
  expect(balances(await summary())).toEqual([2000, -1000, -1000]);

  const stranger = await createClient();
  expect((await stranger.patch(`/expenses/splits/${mine.id}`, { isSettled: false })).status).toBe(404);
  expect((await stranger.delete(`/expenses/${lunch.body.data.expense.id}`)).status).toBe(404);
});

test('bad splits are rejected', async () => {
  const client = await createClient();
  const { id, members } = await tripWith(client, ['Ravi']);
  const other = await tripWith(client, ['Outsider']);
  const add = (extra) => client.post('/expenses', { tripId: id, title: 'X', amountInr: 100, ...extra });
  expect((await add({ customSplits: [{ person: 'me', shareAmountInr: 90 }] })).status).toBe(400);
  expect((await add({ splitBetween: [other.members[0]] })).status).toBe(400);
  expect((await add({ splitBetween: ['me', 'me'] })).status).toBe(400);
  expect((await add({ amountInr: 10.5 })).status).toBe(400);
  expect((await add({ customSplits: [{ person: 'me', shareAmountInr: 40 }, { person: members[0], shareAmountInr: 60 }] })).status).toBe(201);
});

test('someone with shared expenses cannot be removed from the trip', async () => {
  const client = await createClient();
  const { id, members } = await tripWith(client, ['Ravi', 'Meena']);
  await client.post('/expenses', { tripId: id, title: 'Taxi', amountInr: 300, paidBy: members[0], splitBetween: ['me'] });
  expect((await client.delete(`/trips/${id}/members/${members[0]}`)).status).toBe(400);
  expect((await client.delete(`/trips/${id}/members/${members[1]}`)).status).toBe(200);
});
