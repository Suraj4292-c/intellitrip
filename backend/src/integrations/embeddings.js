/** Text embeddings from Gemini: texts with a similar meaning get vectors that point the same way. */
const axios = require('axios');
const config = require('../config/env');

const MODEL = 'models/gemini-embedding-2';
const DIMENSIONS = 768; // must match the vector column in the database
const BATCH = 100;

/** Shortens a vector to our size and to length 1, which keeps its meaning with this model family. */
function fit(values) {
  if (!Array.isArray(values) || values.length < DIMENSIONS) throw new Error('Gemini returned an unusable embedding');
  const cut = values.slice(0, DIMENSIONS);
  const length = Math.hypot(...cut);
  return cut.map((v) => v / length);
}

async function embed(texts) {
  const vectors = [];
  for (let i = 0; i < texts.length; i += BATCH) {
    const batch = texts.slice(i, i + BATCH);
    try {
      const { data } = await axios.post(
        `https://generativelanguage.googleapis.com/v1beta/${MODEL}:batchEmbedContents`,
        { requests: batch.map((text) => ({ model: MODEL, content: { parts: [{ text }] }, outputDimensionality: DIMENSIONS })) },
        { timeout: 15000, headers: { 'x-goog-api-key': config.ai.apiKey } }
      );
      if (data.embeddings?.length !== batch.length) throw new Error('Gemini did not return one embedding per text');
      vectors.push(...data.embeddings.map((e) => fit(e.values)));
    } catch (err) {
      throw new Error(err.response?.data?.error?.message || err.message);
    }
  }
  return vectors;
}

// The model is told through these prefixes which side of a search a text is on.
const embedDocuments = (documents) => embed(documents.map(({ title, content }) => `title: ${title} | text: ${content}`));
const embedQuery = async (query) => (await embed([`task: search result | query: ${query}`]))[0];

module.exports = { embedDocuments, embedQuery };
