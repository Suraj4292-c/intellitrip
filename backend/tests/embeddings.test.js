jest.mock('axios', () => ({ post: jest.fn() }));
const axios = require('axios');
const { embedDocuments, embedQuery } = require('../src/integrations/embeddings');

beforeEach(() => {
  axios.post.mockReset().mockImplementation(async (url, { requests }) => ({ data: { embeddings: requests.map(() => ({ values: Array(3072).fill(2) })) } }));
});

test('vectors fit the database column and have length 1, whatever size Gemini returns', async () => {
  const vector = await embedQuery('quiet monasteries');
  expect(vector).toHaveLength(768);
  expect(Math.hypot(...vector)).toBeCloseTo(1);
  expect(axios.post.mock.calls[0][1].requests[0].content.parts[0].text).toBe('task: search result | query: quiet monasteries');
});

test('many documents are sent in batches, and nothing is sent for none', async () => {
  expect(await embedDocuments([])).toEqual([]);
  expect(axios.post).not.toHaveBeenCalled();
  expect(await embedDocuments(Array.from({ length: 150 }, () => ({ title: 'a', content: 'b' })))).toHaveLength(150);
  expect(axios.post).toHaveBeenCalledTimes(2);
});

test('it reports the reason Gemini gives', async () => {
  axios.post.mockRejectedValue(Object.assign(new Error('Request failed'), { response: { data: { error: { message: 'Quota exceeded' } } } }));
  await expect(embedQuery('x')).rejects.toThrow('Quota exceeded');
});
