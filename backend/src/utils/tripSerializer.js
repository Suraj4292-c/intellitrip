/** Converts a Trip DB row (with days/items included) into the flat
 * itinerary JSON shape used by the frontend, PDF export, and the AI
 * re-planning prompt (which needs to feed the current state back to Gemini). */
function serializeTripToItinerary(trip) {
  return {
    tripId: trip.id,
    tripTitle: trip.title,
    summary: trip.summary,
    destination: trip.destination?.name || trip.title,
    startLocation: trip.startLocation,
    estimatedBudget: trip.estimatedBudgetInr || 0,
    currency: 'INR',
    travelers: trip.travelers,
    status: trip.status,
    startDate: trip.startDate,
    endDate: trip.endDate,
    days: (trip.days || [])
      .sort((a, b) => a.dayNumber - b.dayNumber)
      .map((day) => ({
        day: day.dayNumber,
        date: day.date?.toISOString ? day.date.toISOString().slice(0, 10) : day.date,
        title: day.title,
        weatherSummary: day.notes,
        activities: (day.items || [])
          .sort((a, b) => a.orderIndex - b.orderIndex)
          .map((item) => ({
            id: item.id,
            name: item.name,
            description: item.description,
            location: item.location,
            latitude: item.latitude,
            longitude: item.longitude,
            startTime: item.startTime,
            duration: item.duration,
            estimatedCost: item.estimatedCostInr,
            category: item.category,
            type: item.type === 'HIDDEN_GEM' ? 'hidden_gem' : item.type === 'CUSTOM' ? 'custom' : 'popular',
            placeId: item.placeId,
            weatherNote: item.weatherNote,
          })),
      })),
    aiProvider: trip.aiModelUsed,
  };
}

module.exports = { serializeTripToItinerary };
