const prisma = require('../src/utils/prisma');
const { createClient, cleanUp } = require('./helpers/testUser');

let destination;
const dates = { startDate: '2027-01-05', endDate: '2027-01-07' };

beforeAll(async () => {
  await prisma.destination.deleteMany({ where: { slug: 'placepur' } });
  destination = await prisma.destination.create({
    data: {
      name: 'Placepur', slug: 'placepur', description: 'Test', latitude: 20, longitude: 75,
      places: { create: [{ name: 'किला (Fort)', description: 'पुराना किला', latitude: 20, longitude: 75, avgCostInr: 50 }] },
    },
    include: { places: true },
  });
});
afterAll(async () => {
  await prisma.destination.delete({ where: { id: destination.id } });
  await cleanUp();
});

test('a trip can be made by hand, filled with places and exported', async () => {
  const client = await createClient();
  const { id } = (await client.post('/trips', { title: 'यात्रा', ...dates })).body.data.trip;
  const placeId = destination.places[0].id;

  expect((await client.post(`/trips/${id}/places`, { placeId, dayNumber: 2 })).status).toBe(201);
  expect((await client.post(`/trips/${id}/places`, { placeId, dayNumber: 2 })).status).toBe(201);
  expect((await client.post(`/trips/${id}/places`, { placeId, dayNumber: 4 })).status).toBe(400);

  const { itinerary } = (await client.get(`/trips/${id}`)).body.data;
  expect(itinerary.days).toMatchObject([{ day: 2, date: '2027-01-06' }]);
  const [first] = itinerary.days[0].activities;
  await client.delete(`/trips/${id}/items/${first.id}`);
  expect((await client.get(`/trips/${id}`)).body.data.itinerary.days[0].activities).toHaveLength(1);

  const pdf = await client.get(`/trips/${id}/export/pdf`);
  expect(pdf.status).toBe(200);
  expect(pdf.body.subarray(0, 5).toString()).toBe('%PDF-');
});

test('members can be added without an email, and dates must make sense', async () => {
  const client = await createClient();
  const { id } = (await client.post('/trips', { title: 'T', ...dates })).body.data.trip;
  expect((await client.post(`/trips/${id}/members`, { name: 'Ravi', email: '' })).status).toBe(201);
  expect((await client.post(`/trips/${id}/members`, { name: 'Meena', email: '' })).status).toBe(201);
  expect((await client.post('/trips', { title: 'T', startDate: dates.endDate, endDate: dates.startDate })).status).toBe(400);
});

test('nobody can see or change someone else\'s trip', async () => {
  const [owner, stranger] = [await createClient(), await createClient()];
  const { id } = (await owner.post('/trips', { title: 'Private', ...dates })).body.data.trip;
  expect((await stranger.get(`/trips/${id}`)).status).toBe(404);
  expect((await stranger.get(`/trips/${id}/export/pdf`)).status).toBe(404);
  expect((await stranger.put(`/trips/${id}`, { title: 'x' })).status).toBe(404);
  expect((await stranger.delete(`/trips/${id}`)).status).toBe(404);
  expect((await stranger.post(`/trips/${id}/members`, { name: 'x' })).status).toBe(404);
});
