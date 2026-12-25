const prisma = require('../utils/prisma');
const ApiError = require('../utils/ApiError');
const { serializeTripToItinerary } = require('../utils/tripSerializer');
const { generateItineraryPdf } = require('../utils/pdfGenerator');

const tripInclude = {
  destination: true,
  days: { include: { items: true }, orderBy: { dayNumber: 'asc' } },
  members: true,
};

async function create(req, res) {
  const trip = await prisma.trip.create({
    data: {
      userId: req.user.id,
      destinationId: req.body.destinationId || null,
      title: req.body.title,
      startLocation: req.body.startLocation || null,
      startDate: new Date(req.body.startDate),
      endDate: new Date(req.body.endDate),
      travelers: req.body.travelers,
      budgetInr: req.body.budgetInr || null,
      tripType: req.body.tripType || null,
      interests: req.body.interests || [],
      status: 'DRAFT',
    },
    include: tripInclude,
  });
  res.status(201).json({ success: true, message: 'Trip created', data: { trip } });
}

async function list(req, res) {
  const { status } = req.query;
  const where = { userId: req.user.id };
  if (status) where.status = status;
  const trips = await prisma.trip.findMany({
    where,
    include: { destination: true, _count: { select: { days: true, bookings: true, expenses: true } } },
    orderBy: { createdAt: 'desc' },
  });
  res.json({ success: true, data: { items: trips } });
}

async function getById(req, res) {
  const trip = await prisma.trip.findFirst({ where: { id: req.params.id, userId: req.user.id }, include: tripInclude });
  if (!trip) throw ApiError.notFound('Trip not found');
  res.json({ success: true, data: { trip, itinerary: serializeTripToItinerary(trip) } });
}

async function update(req, res) {
  const existing = await prisma.trip.findFirst({ where: { id: req.params.id, userId: req.user.id } });
  if (!existing) throw ApiError.notFound('Trip not found');

  const data = { ...req.body };
  if (data.startDate) data.startDate = new Date(data.startDate);
  if (data.endDate) data.endDate = new Date(data.endDate);

  const trip = await prisma.trip.update({ where: { id: req.params.id }, data, include: tripInclude });
  res.json({ success: true, message: 'Trip updated', data: { trip } });
}

async function remove(req, res) {
  const existing = await prisma.trip.findFirst({ where: { id: req.params.id, userId: req.user.id } });
  if (!existing) throw ApiError.notFound('Trip not found');
  await prisma.trip.delete({ where: { id: req.params.id } });
  res.json({ success: true, message: 'Trip deleted' });
}

async function addMember(req, res) {
  const trip = await prisma.trip.findFirst({ where: { id: req.params.id, userId: req.user.id } });
  if (!trip) throw ApiError.notFound('Trip not found');
  const member = await prisma.tripMember.create({
    data: { tripId: trip.id, name: req.body.name, email: req.body.email || null },
  });
  res.status(201).json({ success: true, data: { member } });
}

/** Quick-add a curated Place into a trip (creates day 1 if the trip has no days yet). */
async function addPlace(req, res) {
  const trip = await prisma.trip.findFirst({ where: { id: req.params.id, userId: req.user.id }, include: { days: true } });
  if (!trip) throw ApiError.notFound('Trip not found');

  const place = await prisma.place.findUnique({ where: { id: req.body.placeId } });
  if (!place) throw ApiError.notFound('Place not found');

  const dayNumber = req.body.dayNumber || 1;
  let day = trip.days.find((d) => d.dayNumber === dayNumber);
  if (!day) {
    const dayDate = new Date(trip.startDate);
    dayDate.setDate(dayDate.getDate() + (dayNumber - 1));
    day = await prisma.tripDay.create({ data: { tripId: trip.id, dayNumber, date: dayDate, title: `Day ${dayNumber}` } });
  }

  const item = await prisma.itineraryItem.create({
    data: {
      tripDayId: day.id,
      placeId: place.id,
      name: place.name,
      description: place.description,
      location: place.name,
      latitude: place.latitude,
      longitude: place.longitude,
      estimatedCostInr: place.avgCostInr || 0,
      category: 'sightseeing',
      type: place.type,
    },
  });
  res.status(201).json({ success: true, message: `${place.name} added to your trip`, data: { item } });
}

async function exportPdf(req, res) {
  const trip = await prisma.trip.findFirst({ where: { id: req.params.id, userId: req.user.id }, include: tripInclude });
  if (!trip) throw ApiError.notFound('Trip not found');
  const itinerary = serializeTripToItinerary(trip);

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${trip.title.replace(/[^a-z0-9]/gi, '_')}.pdf"`);
  const doc = generateItineraryPdf(itinerary);
  doc.pipe(res);
  doc.end();
}

module.exports = { create, list, getById, update, remove, addMember, addPlace, exportPdf };
