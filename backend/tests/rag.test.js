jest.mock('../src/integrations/wikivoyage', () => ({ findArticles: jest.fn() }));
jest.mock('../src/integrations/embeddings', () => require('./helpers/fakeEmbeddings'));

const { findArticles } = require('../src/integrations/wikivoyage');
const { embedDocuments, embedQuery } = require('../src/integrations/embeddings');
const { chunkArticle } = require('../src/rag/chunks');
const { retrieve } = require('../src/rag/retriever');
const prisma = require('../src/utils/prisma');

const area = 'rag-test';
const article = (text) => ({ title: 'Hilltown', url: 'https://example.org/Hilltown', text });
const ask = (question) => retrieve({ area, name: 'Hilltown', coords: null, places: [], question, dayCount: 2 });
const clear = () => prisma.knowledgeChunk.deleteMany({ where: { area } });

beforeEach(async () => {
  await clear();
  findArticles.mockReset().mockResolvedValue([]);
  embedDocuments.mockClear();
});
afterAll(async () => {
  await clear();
  await prisma.$disconnect();
});

test('articles are cut at their headings, and long sections into several passages', () => {
  const long = Array.from({ length: 30 }, (_, i) => `Temple number ${i} stands on a hill and is open from morning until evening.`).join('\n');
  const chunks = chunkArticle(article(`Hilltown is a small town in the hills with a market and one long street.\n\n== Sleep ==\n${long}\n\n== See ==\n=== Temples ===\n${long}`));
  expect(chunks[0]).toMatchObject({ title: 'Hilltown, See', content: expect.stringMatching(/^Temples:\nTemple number 0/) });
  expect(chunks.filter((c) => c.title === 'Hilltown, See').length).toBeGreaterThan(1);
  expect(chunks.at(-1).title).toBe('Hilltown, Sleep');
  expect(Math.max(...chunks.map((c) => c.content.length))).toBeLessThanOrEqual(1000);
});

test('the passage closest to the question comes first', async () => {
  findArticles.mockResolvedValue([
    article('== Do ==\nRiver rafting and kayaking trips start below the bridge every morning.\n\n== Eat ==\nThe bakery sells apple cake, and the dhaba next door cooks simple thalis.'),
  ]);
  expect((await ask('rafting and kayaking on the river')).passages[0].title).toBe('Hilltown, Do');
  expect((await ask('bakery with apple cake')).passages[0].title).toBe('Hilltown, Eat');
  expect(embedDocuments).toHaveBeenCalledTimes(1); // the second question uses what is stored
});

test('old articles are fetched again and replaced', async () => {
  findArticles.mockResolvedValue([article('== See ==\nThe clock tower is closed for repairs, and nobody knows for how long.')]);
  await ask('clock tower');
  await prisma.knowledgeChunk.updateMany({ where: { area }, data: { createdAt: new Date('2020-01-01') } });
  findArticles.mockResolvedValue([article('== See ==\nThe clock tower is open again, with a small museum on the ground floor.')]);
  const { passages } = await ask('clock tower');
  expect(passages.map((p) => p.content)).toEqual([expect.stringContaining('open again')]);
});

test('a failure gives an empty result instead of an error', async () => {
  findArticles.mockRejectedValue(new Error('offline'));
  expect(await ask('anything')).toEqual({ placeIds: [], passages: [] });
  embedQuery.mockRejectedValueOnce(new Error('over quota'));
  expect(await ask('anything')).toEqual({ placeIds: [], passages: [] });
});
