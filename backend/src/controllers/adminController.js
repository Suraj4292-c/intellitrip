const prisma = require('../utils/prisma');
const ApiError = require('../utils/ApiError');
const { toSafeUser } = require('../services/authService');

async function listUsers(req, res) {
  const { page = 1, limit = 20, search } = req.query;
  const where = search
    ? { OR: [{ fullName: { contains: search, mode: 'insensitive' } }, { email: { contains: search, mode: 'insensitive' } }] }
    : {};
  const take = Math.min(parseInt(limit, 10) || 20, 100);
  const skip = (Math.max(parseInt(page, 10) || 1, 1) - 1) * take;
  const [items, total] = await Promise.all([
    prisma.user.findMany({ where, take, skip, orderBy: { createdAt: 'desc' } }),
    prisma.user.count({ where }),
  ]);
  res.json({ success: true, data: { items: items.map(toSafeUser), total, page: Number(page), limit: take } });
}

async function updateUserStatus(req, res) {
  const { isActive, role } = req.body;
  const data = {};
  if (typeof isActive === 'boolean') data.isActive = isActive;
  if (role) data.role = role;
  const user = await prisma.user.update({ where: { id: req.params.id }, data });
  res.json({ success: true, data: { user: toSafeUser(user) } });
}

async function listTrips(req, res) {
  const { page = 1, limit = 20, status } = req.query;
  const where = status ? { status } : {};
  const take = Math.min(parseInt(limit, 10) || 20, 100);
  const skip = (Math.max(parseInt(page, 10) || 1, 1) - 1) * take;
  const [items, total] = await Promise.all([
    prisma.trip.findMany({
      where,
      take,
      skip,
      include: { user: { select: { fullName: true, email: true } }, destination: { select: { name: true } } },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.trip.count({ where }),
  ]);
  res.json({ success: true, data: { items, total, page: Number(page), limit: take } });
}

async function listBookings(req, res) {
  const { page = 1, limit = 20, status, category } = req.query;
  const where = {};
  if (status) where.status = status;
  if (category) where.category = category;
  const take = Math.min(parseInt(limit, 10) || 20, 100);
  const skip = (Math.max(parseInt(page, 10) || 1, 1) - 1) * take;
  const [items, total] = await Promise.all([
    prisma.booking.findMany({
      where,
      take,
      skip,
      include: { user: { select: { fullName: true, email: true } }, items: true },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.booking.count({ where }),
  ]);
  res.json({ success: true, data: { items, total, page: Number(page), limit: take } });
}

async function updateBookingStatus(req, res) {
  const { status } = req.body;
  const booking = await prisma.booking.update({ where: { id: req.params.id }, data: { status } });
  res.json({ success: true, data: { booking } });
}

async function upsertDestination(req, res) {
  const { id, ...data } = req.body;
  const destination = id
    ? await prisma.destination.update({ where: { id }, data })
    : await prisma.destination.create({ data });
  res.status(id ? 200 : 201).json({ success: true, data: { destination } });
}

async function deleteDestination(req, res) {
  await prisma.destination.delete({ where: { id: req.params.id } });
  res.json({ success: true, message: 'Destination deleted' });
}

async function upsertPlace(req, res) {
  const { id, categoryIds, ...data } = req.body;
  const place = id ? await prisma.place.update({ where: { id }, data }) : await prisma.place.create({ data });

  if (categoryIds) {
    await prisma.placeCategoryOnPlace.deleteMany({ where: { placeId: place.id } });
    await prisma.placeCategoryOnPlace.createMany({
      data: categoryIds.map((categoryId) => ({ placeId: place.id, categoryId })),
      skipDuplicates: true,
    });
  }
  res.status(id ? 200 : 201).json({ success: true, data: { place } });
}

async function deletePlace(req, res) {
  await prisma.place.delete({ where: { id: req.params.id } });
  res.json({ success: true, message: 'Place deleted' });
}

async function analytics(req, res) {
  const [userCount, tripCount, bookingCount, confirmedBookingRevenue, aiTripCount, destinationCount, paymentSuccessCount] = await Promise.all([
    prisma.user.count(),
    prisma.trip.count(),
    prisma.booking.count(),
    prisma.booking.aggregate({ where: { status: 'CONFIRMED' }, _sum: { totalAmountInr: true } }),
    prisma.trip.count({ where: { isAiGenerated: true } }),
    prisma.destination.count(),
    prisma.payment.count({ where: { status: 'SUCCESS' } }),
  ]);

  const bookingsByCategory = await prisma.booking.groupBy({ by: ['category'], _count: { category: true } });
  const bookingsByStatus = await prisma.booking.groupBy({ by: ['status'], _count: { status: true } });

  res.json({
    success: true,
    data: {
      userCount,
      tripCount,
      aiTripCount,
      bookingCount,
      destinationCount,
      paymentSuccessCount,
      confirmedBookingRevenueInr: confirmedBookingRevenue._sum.totalAmountInr || 0,
      bookingsByCategory: bookingsByCategory.map((b) => ({ category: b.category, count: b._count.category })),
      bookingsByStatus: bookingsByStatus.map((b) => ({ status: b.status, count: b._count.status })),
    },
  });
}

module.exports = {
  listUsers,
  updateUserStatus,
  listTrips,
  listBookings,
  updateBookingStatus,
  upsertDestination,
  deleteDestination,
  upsertPlace,
  deletePlace,
  analytics,
};
