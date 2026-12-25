/**
 * Retrieval for the AI planner. For a request it
 *   1. makes sure the destination is indexed: our own places, and Wikivoyage articles about the area,
 *   2. turns the request into an embedding,
 *   3. returns the places and passages closest to it in meaning.
 */
const config = require('../config/env');
const logger = require('../utils/logger');
const { findArticles } = require('../integrations/wikivoyage');
const { embedDocuments, embedQuery } = require('../integrations/embeddings');
const { chunkArticle, chunkPlace } = require('./chunks');
const store = require('./store');

const TIME_LIMIT_MS = 25000;
const REFRESH_AFTER_MS = 90 * 24 * 60 * 60 * 1000;
const NOTHING = { placeIds: [], passages: [] };

/** Indexes new and changed places, and drops the ones that are gone. */
async function indexPlaces(area, places) {
  const chunks = places.map(chunkPlace);
  const stored = await store.list(area, 'GUIDE');
  const known = new Set(stored.map((s) => s.contentHash));
  const current = new Set(chunks.map(store.hashOf));
  const added = chunks.filter((c) => !known.has(store.hashOf(c)));
  const outdatedIds = stored.filter((s) => !current.has(s.contentHash)).map((s) => s.id);
  if (!added.length && !outdatedIds.length) return;
  await store.save({ area, kind: 'GUIDE', chunks: added, vectors: await embedDocuments(added), outdatedIds });
}

/** Fetches and indexes articles the first time a destination is asked for, and again when they are old. */
async function indexArticles(area, name, coords) {
  const stored = await store.list(area, 'WIKIVOYAGE');
  if (stored.some((s) => Date.now() - s.createdAt < REFRESH_AFTER_MS)) return;
  const articles = await findArticles(name, coords);
  const chunks = articles.flatMap(chunkArticle);
  if (!chunks.length) return;
  await store.save({ area, kind: 'WIKIVOYAGE', chunks, vectors: await embedDocuments(chunks), outdatedIds: stored.map((s) => s.id) });
  logger.info(`Indexed ${chunks.length} passages for ${area} from ${articles.map((a) => a.title).join(', ')}`);
}

async function lookUp({ area, name, coords, places, question, dayCount }) {
  // One source failing should not cost us the other.
  const indexing = await Promise.allSettled([indexPlaces(area, places), indexArticles(area, name, coords)]);
  indexing.filter((r) => r.status === 'rejected').forEach((r) => logger.warn(`Indexing ${area} failed: ${r.reason.message}`));

  const vector = await embedQuery(question);
  const [guide, passages] = await Promise.all([
    store.search({ area, kind: 'GUIDE', vector, limit: dayCount * 4 + 4 }),
    store.search({ area, kind: 'WIKIVOYAGE', vector, limit: Math.min(8 + dayCount, 20) }),
  ]);
  logger.info(
    `Retrieved ${guide.length} places and ${passages.length} passages for ${area}: ` +
      passages.slice(0, 5).map((p) => `${p.title} ${p.similarity.toFixed(2)}`).join('; ')
  );
  return { placeIds: guide.map((g) => g.placeId), passages };
}

/** Never throws: without retrieval the planner still has the guide, the weather and the route. */
async function retrieve(request) {
  if (!config.ai.isConfigured) return NOTHING;
  let timer;
  const limit = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error('it took too long')), TIME_LIMIT_MS);
  });
  try {
    return await Promise.race([lookUp(request), limit]);
  } catch (err) {
    logger.warn(`Retrieval for ${request.area} failed: ${err.message}`);
    return NOTHING;
  } finally {
    clearTimeout(timer);
  }
}

module.exports = { retrieve };
