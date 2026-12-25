/**
 * Google Gemini integration (https://aistudio.google.com/app/apikey - free
 * developer tier). Thin wrapper around @google/generative-ai that:
 *   - enforces a request timeout
 *   - asks Gemini for JSON output (responseMimeType) to reduce parsing errors
 *   - falls back to a clearly-labelled DEVELOPMENT MODE generator when no
 *     GEMINI_API_KEY is configured, so the rest of the app (RAG pipeline,
 *     Zod validation, map animation, etc.) is fully exercisable without a key.
 *
 * The dev-mode fallback is a deterministic template engine, NOT a canned
 * "fake AI answer" - it actually reads the retrieved context (destination,
 * places, weather, budget) passed in by ragService and assembles a real
 * itinerary from that data, and is labelled `aiProvider: 'development-mock'`
 * end-to-end so the frontend can show a "Development Mode" badge.
 */
const { GoogleGenerativeAI } = require('@google/generative-ai');
const config = require('../config/env');
const logger = require('../utils/logger');
const { buildDevItinerary, buildDevReplan } = require('./geminiDevFallback');

let client = null;
function getClient() {
  if (!config.ai.isConfigured) return null;
  if (!client) client = new GoogleGenerativeAI(config.ai.geminiApiKey);
  return client;
}

const GENERATION_TIMEOUT_MS = 25000;

/**
 * Calls Gemini with a system + user prompt and asks for strict JSON back.
 * Retries once on transient failure. Throws on unrecoverable errors so the
 * caller (aiService) can decide whether to fall back to the dev generator.
 */
async function generateJson({ systemPrompt, userPrompt, temperature = 0.6 }) {
  const genAI = getClient();
  if (!genAI) {
    const err = new Error('GEMINI_NOT_CONFIGURED');
    err.code = 'GEMINI_NOT_CONFIGURED';
    throw err;
  }

  const model = genAI.getGenerativeModel({
    model: config.ai.geminiModel,
    systemInstruction: systemPrompt,
    generationConfig: {
      temperature,
      responseMimeType: 'application/json',
    },
  });

  const attempt = async () => {
    const result = await Promise.race([
      model.generateContent(userPrompt),
      new Promise((_, reject) => setTimeout(() => reject(new Error('GEMINI_TIMEOUT')), GENERATION_TIMEOUT_MS)),
    ]);
    const text = result.response.text();
    return JSON.parse(text);
  };

  try {
    return await attempt();
  } catch (err) {
    logger.warn(`Gemini call failed (${err.message}), retrying once...`);
    try {
      return await attempt();
    } catch (err2) {
      logger.error('Gemini call failed after retry:', err2.message);
      const wrapped = new Error('GEMINI_REQUEST_FAILED');
      wrapped.cause = err2;
      throw wrapped;
    }
  }
}

module.exports = {
  generateJson,
  buildDevItinerary,
  buildDevReplan,
  isConfigured: () => config.ai.isConfigured,
};
