/**
 * Builds a plan from our own destination guides, without AI. Used when Gemini
 * is not set up or not answering, and labelled as such in the interface.
 */
const START_TIMES = ['09:00 AM', '11:30 AM', '02:30 PM', '05:00 PM'];

const matches = (place, interests) => place.categories.some((c) => interests.includes(c));
const squaredDistance = (a, b) => (a.latitude - b.latitude) ** 2 + (a.longitude - b.longitude) ** 2;

/** Orders places so that each one is the closest remaining stop to the one before. */
function byProximity(places, start) {
  const left = [...places];
  const route = [];
  let from = start;
  while (left.length) {
    left.sort((a, b) => squaredDistance(a, from) - squaredDistance(b, from));
    from = left.shift();
    route.push(from);
  }
  return route;
}

function buildGuidePlan({ request, context, dates }) {
  const interests = request.interests;
  const capacity = dates.length * START_TIMES.length;
  const chosen = [...context.places].sort((a, b) => matches(b, interests) - matches(a, interests)).slice(0, capacity);
  const route = byProximity(chosen, context.coords);

  let next = 0;
  const days = dates.map((date, i) => {
    const count = Math.ceil((route.length - next) / (dates.length - i));
    const stops = route.slice(next, next + count);
    next += count;
    const forecast = context.forecast.find((f) => f.date === date);
    const wet = forecast && /rain|drizzle|storm/i.test(forecast.condition);
    return {
      title: stops.length ? stops.map((s) => s.name).slice(0, 2).join(' and ') : 'Free day',
      activities: stops.map((place, slot) => ({
        name: place.name,
        description: place.description,
        location: context.destinationName,
        latitude: place.latitude,
        longitude: place.longitude,
        startTime: START_TIMES[slot],
        duration: '2 hours',
        estimatedCost: place.avgCostInr || 0,
        category: place.categories[0] || '',
        type: place.type,
        placeId: place.id,
        weatherNote: wet ? 'Rain is forecast. Carry an umbrella.' : null,
      })),
    };
  });

  const perDay = context.avgDailyBudgetInr || 2500;
  return {
    tripTitle: `${context.destinationName}, ${dates.length} ${dates.length === 1 ? 'day' : 'days'}`,
    summary: context.destinationDescription,
    estimatedBudget: perDay * dates.length * request.travelers,
    days,
  };
}

module.exports = { buildGuidePlan };
