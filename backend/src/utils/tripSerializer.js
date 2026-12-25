const { toDateString } = require('./dates');

const tripInclude = {
  destination: true,
  days: { include: { items: { orderBy: { orderIndex: 'asc' } } }, orderBy: { dayNumber: 'asc' } },
  members: { orderBy: { createdAt: 'asc' } },
};

/** The plan as the interface, the PDF and the AI prompt use it. Expects a trip loaded with `tripInclude`. */
function serializeTrip(trip) {
  return {
    tripId: trip.id,
    tripTitle: trip.title,
    summary: trip.summary,
    destination: trip.destination?.name || trip.destinationName || null,
    startLocation: trip.startLocation,
    estimatedBudget: trip.estimatedBudgetInr,
    travelers: trip.travelers,
    startDate: toDateString(trip.startDate),
    endDate: toDateString(trip.endDate),
    isAiGenerated: trip.isAiGenerated,
    sources: trip.sources || [],
    days: trip.days.map((day) => ({
      day: day.dayNumber,
      date: toDateString(day.date),
      title: day.title,
      weatherSummary: day.notes,
      activities: day.items.map((item) => ({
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
        type: item.type.toLowerCase(),
        placeId: item.placeId,
        weatherNote: item.weatherNote,
      })),
    })),
  };
}

module.exports = { serializeTrip, tripInclude };
