const prisma = require('../utils/prisma');
const ApiError = require('../utils/ApiError');

const placeInclude = { categories: { include: { category: true } } };

async function list(req, res) {
  const { search, featured, tag, page, limit } = req.query;
  const contains = { contains: search, mode: 'insensitive' };
  const where = {
    ...(search && { OR: [{ name: contains }, { state: contains }, { description: contains }, { places: { some: { name: contains } } }] }),
    ...(featured === 'true' && { isFeatured: true }),
    ...(tag && { tags: { has: tag } }),
  };
  const [items, total] = await Promise.all([
    prisma.destination.findMany({
      where,
      take: limit,
      skip: (page - 1) * limit,
      orderBy: [{ isFeatured: 'desc' }, { name: 'asc' }],
      include: { _count: { select: { places: true } } },
    }),
    prisma.destination.count({ where }),
  ]);
  res.json({ success: true, data: { items, total, page, limit } });
}

async function getBySlug(req, res) {
  const destination = await prisma.destination.findUnique({
    where: { slug: req.params.slug },
    include: { places: { include: placeInclude, orderBy: [{ type: 'asc' }, { name: 'asc' }] } },
  });
  if (!destination) throw ApiError.notFound('We have no guide for that destination.');
  res.json({ success: true, data: { destination } });
}

async function listCategories(req, res) {
  const categories = await prisma.placeCategory.findMany({ orderBy: { name: 'asc' } });
  res.json({ success: true, data: { categories } });
}

module.exports = { list, getBySlug, listCategories };
