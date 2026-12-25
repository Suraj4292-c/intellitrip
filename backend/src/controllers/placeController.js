const prisma = require('../utils/prisma');

const include = { categories: { include: { category: true } }, destination: { select: { name: true, slug: true } } };

async function list(req, res) {
  const { destinationId, category, type, search, page, limit } = req.query;
  const where = {
    destinationId,
    type,
    ...(search && { name: { contains: search, mode: 'insensitive' } }),
    ...(category && { categories: { some: { category: { slug: category } } } }),
  };
  const [items, total] = await Promise.all([
    prisma.place.findMany({ where, take: limit, skip: (page - 1) * limit, include, orderBy: { name: 'asc' } }),
    prisma.place.count({ where }),
  ]);
  res.json({ success: true, data: { items, total, page, limit } });
}

async function save(req, res) {
  const key = { userId: req.user.id, placeId: req.params.placeId };
  await prisma.savedPlace.upsert({ where: { userId_placeId: key }, update: {}, create: key });
  res.status(201).json({ success: true });
}

async function unsave(req, res) {
  await prisma.savedPlace.deleteMany({ where: { userId: req.user.id, placeId: req.params.placeId } });
  res.json({ success: true });
}

async function listSaved(req, res) {
  const saved = await prisma.savedPlace.findMany({ where: { userId: req.user.id }, include: { place: { include } }, orderBy: { createdAt: 'desc' } });
  res.json({ success: true, data: { items: saved.map((s) => s.place) } });
}

module.exports = { list, save, unsave, listSaved };
