const prisma = require('../utils/prisma');
const ApiError = require('../utils/ApiError');
const { toSafeUser } = require('../services/authService');

const paging = ({ page, limit }) => ({ take: limit, skip: (page - 1) * limit });

async function listUsers(req, res) {
  const { page, limit, search } = req.query;
  const contains = { contains: search, mode: 'insensitive' };
  const where = search ? { OR: [{ fullName: contains }, { email: contains }] } : {};
  const [items, total] = await Promise.all([
    prisma.user.findMany({ where, ...paging(req.query), orderBy: { createdAt: 'desc' } }),
    prisma.user.count({ where }),
  ]);
  res.json({ success: true, data: { items: items.map(toSafeUser), total, page, limit } });
}

async function updateUser(req, res) {
  const { isActive, role } = req.body;
  if (req.params.id === req.user.id && (isActive === false || role === 'TRAVELER')) {
    throw ApiError.badRequest('You cannot remove your own access.');
  }
  const user = await prisma.user.update({ where: { id: req.params.id }, data: req.body });
  res.json({ success: true, data: { user: toSafeUser(user) } });
}

/** Trip counts and dates only: administrators do not see what is inside someone's trip. */
async function listTrips(req, res) {
  const { page, limit } = req.query;
  const [items, total] = await Promise.all([
    prisma.trip.findMany({
      ...paging(req.query),
      select: {
        id: true,
        title: true,
        startDate: true,
        endDate: true,
        travelers: true,
        isAiGenerated: true,
        user: { select: { fullName: true } },
        destination: { select: { name: true } },
      },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.trip.count(),
  ]);
  res.json({ success: true, data: { items, total, page, limit } });
}

async function createDestination(req, res) {
  res.status(201).json({ success: true, data: { destination: await prisma.destination.create({ data: req.body }) } });
}

async function updateDestination(req, res) {
  const destination = await prisma.destination.update({ where: { id: req.params.id }, data: req.body });
  res.json({ success: true, data: { destination } });
}

async function deleteDestination(req, res) {
  await prisma.destination.delete({ where: { id: req.params.id } });
  res.json({ success: true });
}

const placeData = ({ categoryIds, ...data }) => ({ ...data, categories: { create: categoryIds.map((categoryId) => ({ categoryId })) } });

async function createPlace(req, res) {
  res.status(201).json({ success: true, data: { place: await prisma.place.create({ data: placeData(req.body) }) } });
}

async function updatePlace(req, res) {
  const { categories, ...data } = placeData(req.body);
  const place = await prisma.place.update({ where: { id: req.params.id }, data: { ...data, categories: { deleteMany: {}, ...categories } } });
  res.json({ success: true, data: { place } });
}

async function deletePlace(req, res) {
  await prisma.place.delete({ where: { id: req.params.id } });
  res.json({ success: true });
}

async function analytics(req, res) {
  const [users, trips, aiTrips, bookings, destinations, places] = await Promise.all([
    prisma.user.count(),
    prisma.trip.count(),
    prisma.trip.count({ where: { isAiGenerated: true } }),
    prisma.booking.count(),
    prisma.destination.count(),
    prisma.place.count(),
  ]);
  res.json({ success: true, data: { users, trips, aiTrips, bookings, destinations, places } });
}

module.exports = {
  listUsers,
  updateUser,
  listTrips,
  createDestination,
  updateDestination,
  deleteDestination,
  createPlace,
  updatePlace,
  deletePlace,
  analytics,
};
