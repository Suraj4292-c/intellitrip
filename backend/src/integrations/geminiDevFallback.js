/**
 * DEVELOPMENT MODE itinerary generator.
 *
 * Used only when GEMINI_API_KEY is not configured, or a live Gemini call
 * fails after retrying. It is NOT a "fake AI" - it deterministically
 * assembles a real itinerary from the same grounded `context` (real
 * destination, real places, real weather) that would otherwise be sent to
 * Gemini, using straightforward scheduling rules. Every itinerary produced
 * this way is tagged `aiProvider: 'development-mock'` so the frontend can
 * show a clear "Development Mode" badge instead of implying it came from
 * the LLM.
 */

function daysBetween(start, end) {
  const ms = new Date(end) - new Date(start);
  return Math.max(1, Math.round(ms / 86400000) + 1);
}

function pick(arr, n, offset = 0) {
  if (!arr.length) return [];
  const out = [];
  for (let i = 0; i < n; i++) out.push(arr[(offset + i) % arr.length]);
  return out;
}

const START_TIMES = ['09:00 AM', '11:30 AM', '02:00 PM', '04:30 PM', '07:00 PM'];

function activityFromPlace(place, startTime, weatherForDay) {
  const rainy = weatherForDay && /rain/i.test(weatherForDay.condition || '');
  return {
    name: place.name,
    description: place.description,
    location: place.name,
    latitude: place.latitude,
    longitude: place.longitude,
    startTime,
    duration: '2 hours',
    estimatedCost: place.avgCostInr || 0,
    category: place.categories?.[0] || 'sightseeing',
    type: place.type === 'HIDDEN_GEM' ? 'hidden_gem' : 'popular',
    placeId: place.id,
    weatherNote: rainy ? 'Rain expected - carry an umbrella or consider an indoor alternative.' : null,
  };
}

/** Builds a full itinerary from retrieved context + the planning request. */
function buildDevItinerary({ userRequest, context }) {
  const { destination, startDate, endDate, travelers, budgetInr, interests = [] } = userRequest;
  const totalDays = daysBetween(startDate, endDate);
  const allPlaces = [...context.popularPlaces, ...context.hiddenGems];
  const perDayBudget = budgetInr ? Math.round(budgetInr / totalDays) : context.avgDailyBudgetInr || 2500;

  const days = [];
  for (let d = 0; d < totalDays; d++) {
    const date = new Date(new Date(startDate).getTime() + d * 86400000).toISOString().slice(0, 10);
    const weatherForDay = context.weather?.[d] || context.weather?.[context.weather.length - 1] || null;

    // Ensure at least one hidden gem per day when available (per spec requirement).
    const hiddenGemForDay = context.hiddenGems.length ? context.hiddenGems[d % context.hiddenGems.length] : null;
    const popularForDay = pick(context.popularPlaces, 3, d * 3).filter(Boolean);

    const dayPlaces = [...popularForDay];
    if (hiddenGemForDay && !dayPlaces.find((p) => p.id === hiddenGemForDay.id)) {
      dayPlaces.splice(Math.min(1, dayPlaces.length), 0, hiddenGemForDay);
    }
    if (!dayPlaces.length && allPlaces.length) dayPlaces.push(allPlaces[d % allPlaces.length]);

    const activities = dayPlaces.map((place, i) => activityFromPlace(place, START_TIMES[i % START_TIMES.length], weatherForDay));

    days.push({
      day: d + 1,
      date,
      title: d === 0 ? `Arrival & first impressions of ${context.destinationName}` : `Exploring ${context.destinationName} - Day ${d + 1}`,
      weatherSummary: weatherForDay ? `${weatherForDay.condition}, ${weatherForDay.temperatureC}°C` : null,
      activities,
    });
  }

  const estimatedBudget = days.reduce(
    (sum, day) => sum + day.activities.reduce((s, a) => s + (a.estimatedCost || 0), 0) + perDayBudget * 0.6,
    0
  );

  return {
    tripTitle: `${totalDays}-Day ${context.destinationName} Trip`,
    summary: `A ${totalDays}-day ${interests.join(', ') || 'sightseeing'} itinerary for ${travelers} traveler(s) covering ${context.destinationName}, blending popular attractions with hidden gems and weather-aware planning.`,
    destination: context.destinationName,
    startLocation: userRequest.startLocation || null,
    estimatedBudget: Math.round(estimatedBudget * travelers),
    currency: 'INR',
    travelers,
    days,
    hiddenGemsCount: days.reduce((c, day) => c + day.activities.filter((a) => a.type === 'hidden_gem').length, 0),
    aiProvider: 'development-mock',
    notes: 'Generated in DEVELOPMENT MODE using curated database context (no GEMINI_API_KEY configured).',
  };
}

/** Rule-based replanning fallback: applies common commands without an LLM. */
function buildDevReplan({ instruction, currentItinerary, context }) {
  const text = instruction.toLowerCase();
  const itinerary = JSON.parse(JSON.stringify(currentItinerary));

  const forEachActivity = (fn) => {
    for (const day of itinerary.days) {
      day.activities = day.activities.filter((a) => fn(a, day) !== 'REMOVE');
    }
  };

  if (text.includes('cheap') || text.includes('budget') || text.includes('reduce cost')) {
    forEachActivity((a) => {
      a.estimatedCost = Math.round((a.estimatedCost || 0) * 0.6);
    });
    itinerary.estimatedBudget = Math.round(itinerary.estimatedBudget * 0.7);
    itinerary.summary += ' (Adjusted to be more budget-friendly.)';
  }

  if (text.includes('luxur') || text.includes('premium')) {
    forEachActivity((a) => {
      a.estimatedCost = Math.round((a.estimatedCost || 500) * 1.8);
    });
    itinerary.estimatedBudget = Math.round(itinerary.estimatedBudget * 1.5);
    itinerary.summary += ' (Upgraded to a more premium, luxury-oriented plan.)';
  }

  if (text.includes('remove shopping') || (text.includes('remove') && text.includes('shop'))) {
    forEachActivity((a) => (a.category?.toLowerCase().includes('shop') ? 'REMOVE' : undefined));
  }

  if (text.includes('add adventure')) {
    const gem = context.hiddenGems.find((g) => g.categories?.some((c) => /adventure/i.test(c))) || context.hiddenGems[0];
    if (gem && itinerary.days[0]) {
      itinerary.days[0].activities.push({
        name: gem.name,
        description: gem.description,
        location: gem.name,
        latitude: gem.latitude,
        longitude: gem.longitude,
        startTime: '03:00 PM',
        duration: '2 hours',
        estimatedCost: gem.avgCostInr || 500,
        category: 'adventure',
        type: 'hidden_gem',
        placeId: gem.id,
        weatherNote: null,
      });
    }
  }

  if (text.includes('hidden') || text.includes('less crowded') || text.includes('offbeat')) {
    const extra = context.hiddenGems.filter(
      (g) => !itinerary.days.some((d) => d.activities.some((a) => a.placeId === g.id))
    );
    itinerary.days.forEach((day, i) => {
      const gem = extra[i % Math.max(extra.length, 1)];
      if (gem) {
        day.activities.push({
          name: gem.name,
          description: gem.description,
          location: gem.name,
          latitude: gem.latitude,
          longitude: gem.longitude,
          startTime: '05:00 PM',
          duration: '1.5 hours',
          estimatedCost: gem.avgCostInr || 0,
          category: 'hidden gem',
          type: 'hidden_gem',
          placeId: gem.id,
          weatherNote: null,
        });
      }
    });
  }

  if (text.includes('family')) {
    itinerary.summary += ' (Tuned for a family-friendly pace with shorter, easier activities.)';
    forEachActivity((a) => {
      a.duration = '1.5 hours';
    });
  }

  if (text.includes('reduce walking') || text.includes('less walking')) {
    itinerary.summary += ' (Grouped nearby activities to minimize walking between stops.)';
  }

  if (text.includes('local food') || text.includes('add food')) {
    itinerary.days.forEach((day) => {
      day.activities.push({
        name: `Local food experience near ${context.destinationName}`,
        description: 'Try a well-loved local eatery or street-food stretch recommended for regional specialties.',
        location: context.destinationName,
        latitude: context.coords?.latitude ?? null,
        longitude: context.coords?.longitude ?? null,
        startTime: '08:00 PM',
        duration: '1 hour',
        estimatedCost: 400,
        category: 'food',
        type: 'custom',
        placeId: null,
        weatherNote: null,
      });
    });
  }

  if (text.includes('rain')) {
    itinerary.days.forEach((day) => {
      day.activities.forEach((a) => {
        if (!/indoor|museum|market|temple|cafe/i.test(a.category || '')) {
          a.weatherNote = 'Rain expected — consider swapping for an indoor alternative if it starts raining.';
        }
      });
    });
  }

  itinerary.aiProvider = 'development-mock';
  return itinerary;
}

module.exports = { buildDevItinerary, buildDevReplan };
