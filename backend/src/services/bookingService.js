const prisma = require('../utils/prisma');
const { getProvider } = require('../providers');
const ApiError = require('../utils/ApiError');

async function search(category, params) {
  const provider = getProvider(category);
  return provider.search(params);
}

/** Price extraction is normalized across providers (priceInr | totalPriceInr). */
function extractUnitPrice(selectedResult) {
  return selectedResult.priceInr ?? selectedResult.totalPriceInr ?? selectedResult.pricePerNightInr ?? 0;
}

async function createBooking({ userId, tripId, category, provider, selectedResult, quantity }) {
  if (tripId) {
    const trip = await prisma.trip.findFirst({ where: { id: tripId, userId } });
    if (!trip) throw ApiError.notFound('Trip not found');
  }

  const unitPrice = extractUnitPrice(selectedResult);
  const totalAmount = unitPrice * quantity;

  const booking = await prisma.booking.create({
    data: {
      userId,
      tripId: tripId || null,
      category,
      provider,
      status: 'PENDING',
      totalAmountInr: totalAmount,
      metadata: selectedResult,
      items: {
        create: [
          {
            name: selectedResult.name || `${selectedResult.airline || ''} ${selectedResult.flightNumber || ''}`.trim() || `${category} booking`,
            description: selectedResult.description || null,
            quantity,
            unitPriceInr: unitPrice,
            metadata: selectedResult,
          },
        ],
      },
    },
    include: { items: true },
  });
  return booking;
}

async function listForUser(userId, { tripId, status } = {}) {
  const where = { userId };
  if (tripId) where.tripId = tripId;
  if (status) where.status = status;
  return prisma.booking.findMany({ where, include: { items: true, payments: true }, orderBy: { createdAt: 'desc' } });
}

async function getById(userId, id) {
  const booking = await prisma.booking.findFirst({ where: { id, userId }, include: { items: true, payments: true } });
  if (!booking) throw ApiError.notFound('Booking not found');
  return booking;
}

async function updateStatus(id, status, extra = {}) {
  return prisma.booking.update({ where: { id }, data: { status, ...extra } });
}

async function cancel(userId, id) {
  const booking = await prisma.booking.findFirst({ where: { id, userId } });
  if (!booking) throw ApiError.notFound('Booking not found');
  if (booking.status === 'COMPLETED') throw ApiError.badRequest('Completed bookings cannot be cancelled');
  return prisma.booking.update({ where: { id }, data: { status: 'CANCELLED' } });
}

module.exports = { search, createBooking, listForUser, getById, updateStatus, cancel };
