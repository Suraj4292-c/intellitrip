/** Records of what the traveller booked with airlines, railways, hotels and others. */
const prisma = require('../utils/prisma');
const ApiError = require('../utils/ApiError');

const include = { trip: { select: { id: true, title: true } } };

async function assertOwn(req) {
  const booking = await prisma.booking.findFirst({ where: { id: req.params.id, userId: req.user.id } });
  if (!booking) throw ApiError.notFound('That booking could not be found.');
}

async function create(req, res) {
  const { startDate, endDate, ...rest } = req.body;
  if (rest.tripId && !(await prisma.trip.findFirst({ where: { id: rest.tripId, userId: req.user.id } }))) {
    throw ApiError.notFound('That trip could not be found.');
  }
  const booking = await prisma.booking.create({
    data: { ...rest, userId: req.user.id, startDate: startDate && new Date(startDate), endDate: endDate && new Date(endDate) },
    include,
  });
  res.status(201).json({ success: true, data: { booking } });
}

async function list(req, res) {
  const tripId = typeof req.query.tripId === 'string' ? req.query.tripId : undefined;
  const items = await prisma.booking.findMany({
    where: { userId: req.user.id, tripId },
    include,
    orderBy: [{ startDate: { sort: 'asc', nulls: 'last' } }, { createdAt: 'desc' }],
  });
  res.json({ success: true, data: { items } });
}

async function update(req, res) {
  await assertOwn(req);
  const booking = await prisma.booking.update({ where: { id: req.params.id }, data: req.body, include });
  res.json({ success: true, data: { booking } });
}

async function remove(req, res) {
  await assertOwn(req);
  await prisma.booking.delete({ where: { id: req.params.id } });
  res.json({ success: true });
}

module.exports = { create, list, update, remove };
