const bookingService = require('../services/bookingService');

async function search(req, res) {
  const { category, ...params } = req.body;
  const result = await bookingService.search(category, params);
  res.json({
    success: true,
    message: result.provider === 'mock' ? 'Results from DEVELOPMENT MODE mock provider (no live inventory configured for this category).' : 'Live results',
    data: result,
  });
}

async function create(req, res) {
  const booking = await bookingService.createBooking({ userId: req.user.id, ...req.body });
  res.status(201).json({ success: true, message: 'Booking created (pending payment)', data: { booking } });
}

async function list(req, res) {
  const bookings = await bookingService.listForUser(req.user.id, req.query);
  res.json({ success: true, data: { items: bookings } });
}

async function getById(req, res) {
  const booking = await bookingService.getById(req.user.id, req.params.id);
  res.json({ success: true, data: { booking } });
}

async function cancel(req, res) {
  const booking = await bookingService.cancel(req.user.id, req.params.id);
  res.json({ success: true, message: 'Booking cancelled', data: { booking } });
}

module.exports = { search, create, list, getById, cancel };
