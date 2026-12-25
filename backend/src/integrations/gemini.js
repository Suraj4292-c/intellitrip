/** Google Gemini over REST. Asks for JSON, and brings in the next model when one fails or is slow. */
const axios = require('axios');
const config = require('../config/env');
const logger = require('../utils/logger');

const BASE_URL = 'https://generativelanguage.googleapis.com/v1beta/models';
const TOTAL_BUDGET_MS = 75000; // retrieval comes first, and a request may take 120 seconds in all
// How long a model may work alone before the next one starts beside it.
const HEAD_START_MS = 15000;

const parseJson = (text) => JSON.parse(text.replace(/^\s*```(?:json)?/i, '').replace(/```\s*$/, ''));

async function ask(model, { systemPrompt, userPrompt }, signal) {
  const { data } = await axios.post(
    `${BASE_URL}/${model}:generateContent`,
    {
      systemInstruction: { parts: [{ text: systemPrompt }] },
      contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
      // More thinking makes a plan take over a minute.
      generationConfig: { responseMimeType: 'application/json', thinkingConfig: { thinkingLevel: 'low' } },
    },
    { signal, timeout: TOTAL_BUDGET_MS, headers: { 'x-goog-api-key': config.ai.apiKey } }
  );
  const parts = data.candidates?.[0]?.content?.parts || [];
  const text = parts.filter((p) => !p.thought).map((p) => p.text || '').join('');
  return { json: parseJson(text), model };
}

/** The first usable answer wins, and the requests still running are cancelled. */
async function generateJson(prompt) {
  if (!config.ai.isConfigured) throw new Error('GEMINI_API_KEY is not set');

  const waiting = [...config.ai.models];
  const abort = new AbortController();
  let headStart;
  let deadline;
  try {
    return await new Promise((resolve, reject) => {
      let running = 0;
      const startNext = () => {
        clearTimeout(headStart);
        const model = waiting.shift();
        if (!model) return;
        running += 1;
        headStart = setTimeout(startNext, HEAD_START_MS);
        ask(model, prompt, abort.signal).then(resolve, (err) => {
          if (abort.signal.aborted) return;
          running -= 1;
          const reason = err.response?.data?.error?.message || err.message;
          logger.warn(`Gemini model ${model} failed: ${reason}`);
          // A rejected key fails the same way on every model.
          if ([401, 403].includes(err.response?.status)) waiting.length = 0;
          if (waiting.length) startNext();
          else if (!running) reject(new Error(reason));
        });
      };
      deadline = setTimeout(() => reject(new Error('Gemini did not respond in time')), TOTAL_BUDGET_MS);
      startNext();
    });
  } finally {
    clearTimeout(headStart);
    clearTimeout(deadline);
    abort.abort();
  }
}

module.exports = { generateJson };
