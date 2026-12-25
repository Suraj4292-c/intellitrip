/** Knowledge passages in PostgreSQL. pgvector compares their embeddings with the one of a question. */
const crypto = require('crypto');
const { Prisma } = require('@prisma/client');
const prisma = require('../utils/prisma');

const toSql = (vector) => Prisma.sql`${`[${vector.join(',')}]`}::vector`;
const hashOf = ({ title, content, placeId }) => crypto.createHash('sha256').update([title, content, placeId || ''].join('\n')).digest('hex');

const list = (area, kind) =>
  prisma.knowledgeChunk.findMany({ where: { area, kind }, select: { id: true, contentHash: true, createdAt: true } });

/** Adds passages, and removes the ones in `outdatedIds` in the same step. */
async function save({ area, kind, chunks, vectors, outdatedIds = [] }) {
  const rows = chunks.map(
    (c, i) =>
      Prisma.sql`(${crypto.randomUUID()}, ${area}, ${kind}, ${c.title}, ${c.content}, ${c.url || null}, ${c.placeId || null}, ${hashOf(c)}, ${toSql(vectors[i])})`
  );
  await prisma.$transaction([
    prisma.knowledgeChunk.deleteMany({ where: { id: { in: outdatedIds } } }),
    ...(rows.length
      ? [
          prisma.$executeRaw`
            INSERT INTO "KnowledgeChunk" ("id", "area", "kind", "title", "content", "url", "placeId", "contentHash", "embedding")
            VALUES ${Prisma.join(rows)}
            ON CONFLICT ("area", "contentHash") DO NOTHING`,
        ]
      : []),
  ]);
}

/** The passages of an area closest in meaning to the question, best first. `<=>` is cosine distance. */
const search = ({ area, kind, vector, limit }) => prisma.$queryRaw`
  SELECT "title", "content", "url", "placeId", 1 - ("embedding" <=> ${toSql(vector)}) AS "similarity"
  FROM "KnowledgeChunk"
  WHERE "area" = ${area} AND "kind" = ${kind}
  ORDER BY "embedding" <=> ${toSql(vector)}
  LIMIT ${limit}`;

module.exports = { hashOf, list, save, search };
