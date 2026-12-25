const prisma = require('../utils/prisma');
const ApiError = require('../utils/ApiError');
const { addDays, daysBetween } = require('../utils/dates');
const { serializeTrip, tripInclude } = require('../utils/tripSerializer');
const { generateItineraryPdf } = require('../utils/pdfGenerator');

async function findOwnTrip(req, include) {
  const trip = await prisma.trip.findFirst({ where: { id: req.params.id, userId: req.user.id }, include });
  if (!trip) throw ApiError.notFound('That trip could not be found.');
  return trip;
}

async function create(req, res) {
  const { startDate, endDate, ...rest } = req.body;
  const trip = await prisma.trip.create({
    data: { ...rest, userId: req.user.id, startDate: new Date(startDate), endDate: new Date(endDate) },
  });
  res.status(201).json({ success: true, data: { trip } });
}

async function list(req, res) {
  const items = await prisma.trip.findMany({
    where: { userId: req.user.id },
    include: { destination: { select: { name: true, heroImageUrl: true } }, _count: { select: { days: true, bookings: true, expenses: true } } },
    orderBy: { startDate: 'desc' },
  });
  res.json({ success: true, data: { items } });
}

async function getById(req, res) {
  const trip = await findOwnTrip(req, tripInclude);
  res.json({ success: true, data: { trip, itinerary: serializeTrip(trip) } });
}

async function update(req, res) {
  await findOwnTrip(req);
  const trip = await prisma.trip.update({ where: { id: req.params.id }, data: req.body });
  res.json({ success: true, data: { trip } });
}

async function remove(req, res) {
  await findOwnTrip(req);
  await prisma.trip.delete({ where: { id: req.params.id } });
  res.json({ success: true });
}

async function addMember(req, res) {
  const trip = await findOwnTrip(req);
  const member = await prisma.tripMember.create({ data: { tripId: trip.id, name: req.body.name, email: req.body.email || null } });
  res.status(201).json({ success: true, data: { member } });
}

async function removeMember(req, res) {
  await findOwnTrip(req);
  const { memberId } = req.params;
  const shared = await prisma.expense.count({ where: { OR: [{ paidByMemberId: memberId }, { splits: { some: { tripMemberId: memberId } } }] } });
  if (shared) throw ApiError.badRequest('This person is part of a shared expense. Delete that expense first.');
  await prisma.tripMember.deleteMany({ where: { id: memberId, tripId: req.params.id } });
  res.json({ success: true });
}

/** Adds a place from Explore to one day of a trip. */
async function addPlace(req, res) {
  const { placeId, dayNumber } = req.body;
  const trip = await findOwnTrip(req);
  if (dayNumber > daysBetween(trip.startDate, trip.endDate)) throw ApiError.badRequest('That day is outside the trip.');
  const place = await prisma.place.findUnique({ where: { id: placeId }, include: { categories: { include: { category: true } } } });
  if (!place) throw ApiError.notFound('That place could not be found.');

  const day = await prisma.tripDay.upsert({
    where: { tripId_dayNumber: { tripId: trip.id, dayNumber } },
    update: {},
    create: { tripId: trip.id, dayNumber, date: addDays(trip.startDate, dayNumber - 1), title: `Day ${dayNumber}` },
  });
  const last = await prisma.itineraryItem.aggregate({ where: { tripDayId: day.id }, _max: { orderIndex: true } });
  await prisma.itineraryItem.create({
    data: {
      tripDayId: day.id,
      placeId: place.id,
      orderIndex: (last._max.orderIndex ?? -1) + 1,
      name: place.name,
      description: place.description,
      latitude: place.latitude,
      longitude: place.longitude,
      estimatedCostInr: place.avgCostInr || 0,
      category: place.categories[0]?.category.slug || null,
      type: place.type,
    },
  });
  res.status(201).json({ success: true, message: `${place.name} added to day ${dayNumber}` });
}

async function removeItem(req, res) {
  await findOwnTrip(req);
  await prisma.itineraryItem.deleteMany({ where: { id: req.params.itemId, tripDay: { tripId: req.params.id } } });
  res.json({ success: true });
}

async function exportPdf(req, res) {
  const trip = await findOwnTrip(req, tripInclude);
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', 'attachment; filename="itinerary.pdf"');
  const doc = generateItineraryPdf(serializeTrip(trip));
  doc.pipe(res);
  doc.end();
}

module.exports = { create, list, getById, update, remove, addMember, removeMember, addPlace, removeItem, exportPdf };
