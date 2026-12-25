/** Google Gemini over REST. Asks for JSON and moves down the model list on failure. */
const axios = require('axios');
const config = require('../config/env');
const logger = require('../utils/logger');

const BASE_URL = 'https://generativelanguage.googleapis.com/v1beta/models';
const TOTAL_BUDGET_MS = 90000;

const parseJson = (text) => JSON.parse(text.replace(/^\s*```(?:json)?/i, '').replace(/```\s*$/, ''));

async function generateJson({ systemPrompt, userPrompt }) {
  if (!config.ai.isConfigured) throw new Error('GEMINI_API_KEY is not set');

  const deadline = Date.now() + TOTAL_BUDGET_MS;
  let lastError;
  for (const model of config.ai.models) {
    const timeout = Math.min(60000, deadline - Date.now());
    if (timeout < 5000) break;
    try {
      const { data } = await axios.post(
        `${BASE_URL}/${model}:generateContent`,
        {
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
          generationConfig: { temperature: 0.6, responseMimeType: 'application/json' },
        },
        { timeout, headers: { 'x-goog-api-key': config.ai.apiKey } }
      );
      const parts = data.candidates?.[0]?.content?.parts || [];
      const text = parts.filter((p) => !p.thought).map((p) => p.text || '').join('');
      return { json: parseJson(text), model };
    } catch (err) {
      lastError = new Error(err.response?.data?.error?.message || err.message);
      logger.warn(`Gemini model ${model} failed: ${lastError.message}`);
      // A rejected key fails the same way on every model.
      if ([401, 403].includes(err.response?.status)) break;
    }
  }
  throw lastError || new Error('Gemini did not respond in time');
}

module.exports = { generateJson };
