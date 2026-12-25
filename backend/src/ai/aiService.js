const gemini = require('../integrations/gemini');
const config = require('../config/env');
const prisma = require('../utils/prisma');
const logger = require('../utils/logger');
const ApiError = require('../utils/ApiError');
const plans = require('../services/plans');
const { addDays, toDateString, daysBetween } = require('../utils/dates');
const { serializeTrip, tripInclude } = require('../utils/tripSerializer');
const { ItinerarySchema } = require('./schemas');
const { buildContext, forPrompt, sourcesOf } = require('./context');
const { buildGuidePlan } = require('./guidePlanner');
const prompts = require('./prompts');

const ITEM_TYPES = { popular: 'POPULAR', hidden_gem: 'HIDDEN_GEM', custom: 'CUSTOM' };

const dateRange = (start, count) => Array.from({ length: count }, (_, i) => toDateString(addDays(start, i)));

/** Asks Gemini for a plan. Returns null when it fails, so the caller can decide what to do instead. */
async function askGemini(userPrompt, language) {
  try {
    const { json, model } = await gemini.generateJson({ systemPrompt: prompts.systemPrompt(language), userPrompt });
    return { itinerary: ItinerarySchema.parse(json), model };
  } catch (err) {
    logger.warn(`AI plan failed: ${err.message}`);
    return null;
  }
}

/** Day rows for the database. Known places take their facts from our guide, not from the model. */
function toDayRows(itinerary, { startDate, places, forecast }) {
  const known = new Map(places.map((p) => [p.id, p]));
  return itinerary.days.map((day, i) => {
    const date = addDays(startDate, i);
    const weather = forecast.find((f) => f.date === toDateString(date));
    return {
      dayNumber: i + 1,
      date,
      title: day.title,
      notes: weather ? `${weather.condition}, ${weather.minC} to ${weather.maxC}°C` : null,
      items: {
        create: day.activities.map((a, orderIndex) => {
          const place = known.get(a.placeId);
          return {
            orderIndex,
            name: a.name,
            description: a.description,
            location: a.location,
            latitude: place?.latitude ?? a.latitude,
            longitude: place?.longitude ?? a.longitude,
            startTime: a.startTime,
            duration: a.duration,
            estimatedCostInr: Math.round(a.estimatedCost),
            category: a.category,
            type: ITEM_TYPES[place?.type || (a.type === 'hidden_gem' ? 'custom' : a.type)],
            weatherNote: weather ? a.weatherNote : null,
            placeId: place?.id || null,
          };
        }),
      },
    };
  });
}

async function planTrip(user, request) {
  const startDate = new Date(request.startDate);
  const dayCount = daysBetween(request.startDate, request.endDate);
  const { maxTripDays, tier } = plans.planFor(user);
  if (dayCount > maxTripDays) {
    throw ApiError.badRequest(
      tier === 'FREE' ? `The Free plan covers trips of up to ${maxTripDays} days.` : `Trips can be up to ${maxTripDays} days long.`
    );
  }

  await plans.assertCanUseAi(user);
  const dates = dateRange(startDate, dayCount);
  const { interests, foodPreferences, budgetStyle, travelStyle } = user.preferences || {};
  const preferences = { interests, foodPreferences, budgetStyle, travelStyle };
  const context = await buildContext({
    destinationQuery: request.destination,
    startLocation: request.startLocation,
    dates,
    question: prompts.searchQuestion({ ...request, dates, preferences }),
  });

  let result = null;
  if (config.ai.isConfigured) {
    result = await askGemini(
      prompts.planPrompt({
        request,
        preferences,
        context: forPrompt(context),
        dates,
      }),
      request.language
    );
    if (result && result.itinerary.days.length !== dayCount) result = null;
    if (result) await plans.recordAiUse(user.id);
  }
  if (!result) {
    if (!context.places.length) {
      throw ApiError.serviceUnavailable(
        `The AI planner is not available right now, and we have no guide for ${request.destination} yet. Pick a destination from Explore, or try again later.`
      );
    }
    result = { itinerary: buildGuidePlan({ request, context, dates }), model: null };
  }

  const trip = await prisma.trip.create({
    data: {
      userId: user.id,
      destinationId: context.destination?.id || null,
      destinationName: context.destinationName,
      title: result.itinerary.tripTitle,
      summary: result.itinerary.summary,
      startLocation: request.startLocation || null,
      startDate,
      endDate: new Date(request.endDate),
      travelers: request.travelers,
      budgetInr: request.budgetInr ?? null,
      estimatedBudgetInr: Math.round(result.itinerary.estimatedBudget),
      tripType: request.tripType || null,
      interests: request.interests,
      status: 'PLANNED',
      aiRawRequest: request.notes || null,
      aiModelUsed: result.model,
      isAiGenerated: Boolean(result.model),
      sources: result.model ? sourcesOf(context) : [],
      days: { create: toDayRows(result.itinerary, { startDate, places: context.places, forecast: context.forecast }) },
    },
    include: tripInclude,
  });
  return { itinerary: serializeTrip(trip), drive: context.drive };
}

async function refineTrip(user, { tripId, instruction, language }) {
  if (!config.ai.isConfigured) throw ApiError.serviceUnavailable('Changing a plan with AI is not available yet.');
  const trip = await prisma.trip.findFirst({ where: { id: tripId, userId: user.id }, include: tripInclude });
  if (!trip) throw ApiError.notFound('That trip could not be found.');
  await plans.assertCanUseAi(user);

  const { maxTripDays } = plans.planFor(user);
  const dates = dateRange(trip.startDate, maxTripDays);
  const destination = trip.destination?.name || trip.destinationName || trip.title;
  const context = await buildContext({
    destinationQuery: destination,
    dates,
    question: prompts.searchQuestion({ destination, dates, interests: trip.interests, notes: instruction }),
  });
  const { tripTitle, summary, estimatedBudget, days } = serializeTrip(trip);
  const result = await askGemini(
    prompts.replanPrompt({ instruction, itinerary: { tripTitle, summary, estimatedBudget, days }, context: forPrompt(context) }),
    language
  );
  if (!result) throw ApiError.serviceUnavailable('The AI planner did not answer. Your trip is unchanged. Try again in a minute.');
  if (result.itinerary.days.length > maxTripDays) throw ApiError.badRequest(`Your plan covers trips of up to ${maxTripDays} days.`);
  await plans.recordAiUse(user.id);

  // One nested write, so a failure leaves the old plan in place.
  const updated = await prisma.trip.update({
    where: { id: trip.id },
    data: {
      title: result.itinerary.tripTitle,
      summary: result.itinerary.summary,
      estimatedBudgetInr: Math.round(result.itinerary.estimatedBudget),
      endDate: addDays(trip.startDate, result.itinerary.days.length - 1),
      aiModelUsed: result.model,
      isAiGenerated: true,
      sources: sourcesOf(context),
      days: {
        deleteMany: {},
        create: toDayRows(result.itinerary, { startDate: trip.startDate, places: context.places, forecast: context.forecast }),
      },
    },
    include: tripInclude,
  });
  return { itinerary: serializeTrip(updated) };
}

module.exports = { planTrip, refineTrip };
