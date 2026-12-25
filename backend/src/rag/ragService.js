/**
 * ragService - orchestrates Retrieval + prompt assembly (the "RAG" glue).
 * aiService calls this to get everything it needs before talking to Gemini.
 */
const retrievalService = require('./retrievalService');
const promptService = require('./promptService');

async function prepareForPlanning(userRequest) {
  const context = await retrievalService.buildRetrievalContext({
    destinationQuery: userRequest.destination,
    startLocation: userRequest.startLocation,
    startDate: userRequest.startDate,
    endDate: userRequest.endDate,
    interests: userRequest.interests,
  });

  const systemPrompt = promptService.buildSystemPrompt(userRequest.language);
  const userPrompt = promptService.buildPlanningUserPrompt({ userRequest, context });

  return { context, systemPrompt, userPrompt };
}

async function prepareForReplan({ instruction, currentItinerary, destinationQuery, language }) {
  const context = await retrievalService.buildRetrievalContext({
    destinationQuery: destinationQuery || currentItinerary.destination,
    startLocation: currentItinerary.startLocation,
    startDate: currentItinerary.days?.[0]?.date || new Date().toISOString(),
    endDate: currentItinerary.days?.[currentItinerary.days.length - 1]?.date || new Date().toISOString(),
    interests: [],
  });

  const systemPrompt = promptService.buildSystemPrompt(language);
  const userPrompt = promptService.buildReplanUserPrompt({ instruction, currentItinerary, context });

  return { context, systemPrompt, userPrompt };
}

module.exports = { prepareForPlanning, prepareForReplan };
