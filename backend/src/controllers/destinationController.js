const prisma = require('../utils/prisma');
const ApiError = require('../utils/ApiError');

async function list(req, res) {
  const { search, featured, tag, page = 1, limit = 20 } = req.query;
  const where = {};
  if (search) {
    where.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { state: { contains: search, mode: 'insensitive' } },
      { description: { contains: search, mode: 'insensitive' } },
    ];
  }
  if (featured === 'true') where.isFeatured = true;
  if (tag) where.tags = { has: tag };

  const take = Math.min(parseInt(limit, 10) || 20, 50);
  const skip = (Math.max(parseInt(page, 10) || 1, 1) - 1) * take;

  const [items, total] = await Promise.all([
    prisma.destination.findMany({
      where,
      take,
      skip,
      orderBy: [{ isFeatured: 'desc' }, { name: 'asc' }],
      include: { _count: { select: { places: true } } },
    }),
    prisma.destination.count({ where }),
  ]);

  res.json({ success: true, data: { items, total, page: Number(page), limit: take } });
}

async function getBySlug(req, res) {
  const destination = await prisma.destination.findUnique({
    where: { slug: req.params.slug },
    include: {
      places: { include: { categories: { include: { category: true } } } },
      reviews: { take: 10, orderBy: { createdAt: 'desc' }, include: { user: { select: { fullName: true } } } },
    },
  });
  if (!destination) throw ApiError.notFound('Destination not found');
  res.json({ success: true, data: { destination } });
}

async function listCategories(req, res) {
  const categories = await prisma.placeCategory.findMany({ orderBy: { name: 'asc' } });
  res.json({ success: true, data: { categories } });
}

module.exports = { list, getBySlug, listCategories };
