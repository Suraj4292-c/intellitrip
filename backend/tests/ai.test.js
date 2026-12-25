jest.mock('../src/integrations/gemini', () => ({ generateJson: jest.fn() }));
jest.mock('../src/integrations/weather', () => ({ getForecast: jest.fn() }));
jest.mock('../src/integrations/geo', () => ({ geocode: jest.fn(), getDrive: jest.fn() }));

jest.mock('../src/integrations/wikivoyage', () => ({ findArticles: jest.fn() }));
jest.mock('../src/integrations/embeddings', () => require('./helpers/fakeEmbeddings'));

const { generateJson } = require('../src/integrations/gemini');
const { getForecast } = require('../src/integrations/weather');
const geo = require('../src/integrations/geo');
const { findArticles } = require('../src/integrations/wikivoyage');
const prisma = require('../src/utils/prisma');
const { createClient, cleanUp } = require('./helpers/testUser');

let destination;
let place;
const request = { destination: 'testpur', startDate: '2027-03-10', endDate: '2027-03-11', travelers: 2 };
const activity = (extra) => ({ name: 'Walk', startTime: '09:00 AM', estimatedCost: 100, type: 'popular', ...extra });
const aiPlan = (days) => ({ tripTitle: 'Two days in Testpur', summary: 'Short', estimatedBudget: 9000, days });

const ARTICLE = `Farvalley is a high and dry valley with very few roads and long winters.

== See ==
The old monastery has a prayer hall where monks chant every morning before sunrise.

== Eat ==
Every restaurant on the main street serves noodle soup and steamed dumplings all day.
`;

beforeAll(async () => {
  await prisma.destination.deleteMany({ where: { slug: 'testpur' } });
  destination = await prisma.destination.create({
    data: {
      name: 'Testpur', slug: 'testpur', description: 'A test town', latitude: 20, longitude: 75, avgDailyBudgetInr: 1000,
      places: { create: Array.from({ length: 5 }, (_, i) => ({ name: `Place ${i}`, description: 'Nice', latitude: 20 + i / 100, longitude: 75 })) },
    },
    include: { places: true },
  });
  [place] = destination.places;
});
beforeEach(() => {
  generateJson.mockReset();
  getForecast.mockReset().mockResolvedValue([
    { date: '2027-03-09', condition: 'Snow', minC: 1, maxC: 2 },
    { date: '2027-03-11', condition: 'Rain', minC: 18, maxC: 27 },
  ]);
  geo.geocode.mockReset().mockResolvedValue(null);
  findArticles.mockReset().mockResolvedValue([]);
});
afterAll(async () => {
  await prisma.knowledgeChunk.deleteMany({ where: { area: { in: ['testpur', 'nowhere', 'farvalley'] } } });
  await prisma.destination.delete({ where: { id: destination.id } });
  await cleanUp();
});

test('an AI plan is saved with real dates, weather for the right day and only known places linked', async () => {
  const client = await createClient();
  const madeUp = '00000000-0000-4000-8000-000000000000';
  generateJson.mockResolvedValue({
    model: 'test-model',
    json: aiPlan([
      { title: 'One', activities: [activity({ placeId: place.id, latitude: 1, longitude: 1 })] },
      { title: 'Two', activities: [activity({ placeId: madeUp, type: 'hidden_gem' }), activity({ latitude: 999 })] },
    ]),
  });
  const res = await client.post('/ai/plan', request);
  expect(res.status).toBe(201);
  const { itinerary } = res.body.data;
  expect(itinerary).toMatchObject({ isAiGenerated: true, destination: 'Testpur', startDate: '2027-03-10' });
  expect(itinerary.days.map((d) => [d.date, d.weatherSummary])).toEqual([['2027-03-10', null], ['2027-03-11', 'Rain, 18 to 27°C']]);
  expect(itinerary.days[0].activities[0]).toMatchObject({ placeId: place.id, latitude: place.latitude });
  expect(itinerary.days[1].activities[0]).toMatchObject({ placeId: null, type: 'custom' });
  expect(itinerary.days[1].activities[1].latitude).toBeNull();
});

test('when AI fails, a plan from our guide is made, marked as such and not counted', async () => {
  const client = await createClient();
  generateJson.mockRejectedValue(new Error('overloaded'));
  const res = await client.post('/ai/plan', request);
  expect(res.status).toBe(201);
  const { itinerary } = res.body.data;
  expect(itinerary.isAiGenerated).toBe(false);
  const names = itinerary.days.flatMap((d) => d.activities.map((a) => a.name));
  expect(names).toHaveLength(5);
  expect(new Set(names).size).toBe(5);
  expect(await prisma.aiUsage.count({ where: { userId: client.user.id } })).toBe(0);
});

test('when AI fails and there is no guide, it says so instead of inventing a plan', async () => {
  const client = await createClient();
  generateJson.mockResolvedValue({ model: 'm', json: { nonsense: true } });
  const res = await client.post('/ai/plan', { ...request, destination: 'Nowhere' });
  expect(res.status).toBe(503);
  expect(await prisma.trip.count({ where: { userId: client.user.id } })).toBe(0);
});

test('Free accounts are limited to 5 plans a day and 7 days; Premium is not', async () => {
  const free = await createClient();
  const premium = await createClient({ isPremium: true });
  const usage = { data: Array.from({ length: 5 }, () => ({ userId: free.user.id })) };
  await prisma.aiUsage.createMany(usage);
  await prisma.aiUsage.createMany({ data: usage.data.map(() => ({ userId: premium.user.id })) });
  generateJson.mockRejectedValue(new Error('down'));
  const long = { ...request, endDate: '2027-03-20' };
  expect((await free.post('/ai/plan', long)).status).toBe(400);
  expect((await free.post('/ai/plan', request)).status).toBe(429);
  expect((await premium.post('/ai/plan', long)).status).toBe(201);
});

test('changing a plan replaces its days, and a failed change leaves it alone', async () => {
  const client = await createClient();
  generateJson.mockRejectedValue(new Error('down'));
  const { tripId } = (await client.post('/ai/plan', request)).body.data.itinerary;
  const change = { tripId, instruction: 'Make it one day' };

  expect((await client.post('/ai/replan', change)).status).toBe(503);
  expect((await client.get(`/trips/${tripId}`)).body.data.itinerary.days).toHaveLength(2);

  generateJson.mockResolvedValue({ model: 'm', json: aiPlan([{ title: 'Only', activities: [activity()] }]) });
  const res = await client.post('/ai/replan', change);
  expect(res.body.data.itinerary).toMatchObject({ destination: 'Testpur', endDate: '2027-03-10' });
  expect(res.body.data.itinerary.days).toHaveLength(1);

  const stranger = await createClient();
  expect((await stranger.post('/ai/replan', change)).status).toBe(404);
});

test('impossible dates are rejected', async () => {
  const client = await createClient();
  expect((await client.post('/ai/plan', { ...request, endDate: '2027-03-01' })).status).toBe(400);
  expect((await client.post('/ai/plan', { ...request, startDate: '2027-13-45' })).status).toBe(400);
});

test('a place without a guide is planned from the passages that fit the request, and names its sources', async () => {
  const client = await createClient();
  const url = 'https://en.wikivoyage.org/wiki/Farvalley';
  findArticles.mockResolvedValue([{ title: 'Farvalley', url, text: ARTICLE }]);
  generateJson.mockResolvedValue({ model: 'm', json: aiPlan([1, 2].map(() => ({ title: 'Day', activities: [activity({ type: 'custom' })] }))) });

  const plan = (notes) => client.post('/ai/plan', { ...request, destination: 'Farvalley', notes });
  const res = await plan('monastery prayer hall monks');
  expect(res.status).toBe(201);
  expect(res.body.data.itinerary).toMatchObject({ destination: 'Farvalley', sources: [{ title: 'Farvalley', url }] });
  const prompt = () => generateJson.mock.calls.at(-1)[0].userPrompt;
  const firstPassage = () => JSON.parse(prompt().match(/CONTEXT:\n(.*)/)[1]).passages[0];
  expect(firstPassage().text).toMatch(/monastery/);

  await plan('noodle soup dumplings restaurant');
  expect(firstPassage()).toMatchObject({ from: 'Farvalley, Eat' });
  // The second plan uses what the first one stored.
  expect(findArticles).toHaveBeenCalledTimes(1);
});
