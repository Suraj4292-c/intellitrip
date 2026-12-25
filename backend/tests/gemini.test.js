jest.mock('axios', () => ({ post: jest.fn(), create: jest.fn(() => ({})) }));
jest.mock('../src/config/env', () => ({ ai: { isConfigured: true, apiKey: 'k', models: ['one', 'two', 'three'] } }));

const axios = require('axios');
const { generateJson } = require('../src/integrations/gemini');

const answer = (text) => ({ data: { candidates: [{ content: { parts: [{ text }] } }] } });
const failure = (status) => Object.assign(new Error('failed'), { response: { status, data: { error: { message: `status ${status}` } } } });
const askedModels = () => axios.post.mock.calls.map(([url]) => url.match(/models\/(\w+):/)[1]);
const never = () => new Promise(() => {});

beforeEach(() => {
  jest.useFakeTimers();
  axios.post.mockReset();
});
afterEach(() => jest.useRealTimers());

test('a quick answer uses one model only', async () => {
  axios.post.mockResolvedValue(answer('```json\n{"a":1}\n```'));
  expect(await generateJson({})).toEqual({ json: { a: 1 }, model: 'one' });
  expect(askedModels()).toEqual(['one']);
});

test('an overloaded model or an unreadable answer moves on at once', async () => {
  axios.post.mockRejectedValueOnce(failure(503)).mockResolvedValueOnce(answer('not json')).mockResolvedValueOnce(answer('{}'));
  expect((await generateJson({})).model).toBe('three');
});

test('a slow model gets company, and is cancelled when the other answers first', async () => {
  axios.post.mockImplementationOnce(never).mockResolvedValueOnce(answer('{}'));
  const result = generateJson({});
  expect(askedModels()).toEqual(['one']);
  await jest.advanceTimersByTimeAsync(15000);
  expect((await result).model).toBe('two');
  expect(axios.post.mock.calls[0][2].signal.aborted).toBe(true);
});

test('a rejected key stops at the first model', async () => {
  axios.post.mockRejectedValue(failure(403));
  await expect(generateJson({})).rejects.toThrow('status 403');
  expect(askedModels()).toEqual(['one']);
});

test('it gives up when no model answers in time', async () => {
  axios.post.mockImplementation(never);
  const result = expect(generateJson({})).rejects.toThrow('in time');
  await jest.advanceTimersByTimeAsync(75000);
  await result;
});
