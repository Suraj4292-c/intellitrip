/** Stands in for Gemini: texts that share words get similar vectors. */
const crypto = require('crypto');

function embed(text) {
  const vector = Array(768).fill(0);
  for (const word of text.toLowerCase().match(/[a-z]{4,}/g) || []) vector[crypto.createHash('md5').update(word).digest().readUInt16BE(0) % 768] += 1;
  const length = Math.hypot(...vector) || 1;
  return vector.map((v) => v / length);
}

module.exports = {
  embedDocuments: jest.fn(async (documents) => documents.map((d) => embed(`${d.title} ${d.content}`))),
  embedQuery: jest.fn(async (query) => embed(query)),
};
