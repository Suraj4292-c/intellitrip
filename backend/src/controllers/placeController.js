const prisma = require('../utils/prisma');
const ApiError = require('../utils/ApiError');

async function list(req, res) {
  const { destinationId, category, type, search, page = 1, limit = 24 } = req.query;
  const where = {};
  if (destinationId) where.destinationId = destinationId;
  if (type) where.type = type.toUpperCase();
  if (search) where.name = { contains: search, mode: 'insensitive' };
  if (category) where.categories = { some: { category: { slug: category } } };

  const take = Math.min(parseInt(limit, 10) || 24, 50);
  const skip = (Math.max(parseInt(page, 10) || 1, 1) - 1) * take;

  const [items, total] = await Promise.all([
    prisma.place.findMany({
      where,
      take,
      skip,
      include: { categories: { include: { category: true } }, destination: { select: { name: true, slug: true } } },
      orderBy: { rating: 'desc' },
    }),
    prisma.place.count({ where }),
  ]);

  res.json({ success: true, data: { items, total, page: Number(page), limit: take } });
}

async function getById(req, res) {
  const place = await prisma.place.findUnique({
    where: { id: req.params.id },
    include: {
      categories: { include: { category: true } },
      destination: true,
      reviews: { take: 10, orderBy: { createdAt: 'desc' }, include: { user: { select: { fullName: true } } } },
    },
  });
  if (!place) throw ApiError.notFound('Place not found');
  res.json({ success: true, data: { place } });
}

async function savePlace(req, res) {
  const { placeId } = req.body;
  const place = await prisma.place.findUnique({ where: { id: placeId } });
  if (!place) throw ApiError.notFound('Place not found');

  const saved = await prisma.savedPlace.upsert({
    where: { userId_placeId: { userId: req.user.id, placeId } },
    update: {},
    create: { userId: req.user.id, placeId },
  });
  res.status(201).json({ success: true, message: 'Place saved', data: { saved } });
}

async function unsavePlace(req, res) {
  await prisma.savedPlace.deleteMany({ where: { userId: req.user.id, placeId: req.params.placeId } });
  res.json({ success: true, message: 'Place removed from saved list' });
}

async function listSaved(req, res) {
  const saved = await prisma.savedPlace.findMany({
    where: { userId: req.user.id },
    include: { place: { include: { destination: true } } },
    orderBy: { createdAt: 'desc' },
  });
  res.json({ success: true, data: { items: saved } });
}

module.exports = { list, getById, savePlace, unsavePlace, listSaved };
