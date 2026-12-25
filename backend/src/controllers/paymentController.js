const paymentService = require('../services/paymentService');

async function initiate(req, res) {
  const result = await paymentService.initiate({ userId: req.user.id, ...req.body });
  res.status(201).json({
    success: true,
    message: result.checkoutMode === 'mock' ? 'Payment order created in DEVELOPMENT MODE (simulated, no real transaction).' : 'Payment order created',
    data: result,
  });
}

async function verify(req, res) {
  const payment = await paymentService.verify(req.body);
  res.json({ success: true, message: 'Payment verified, booking confirmed', data: { payment } });
}

async function mockComplete(req, res) {
  const payment = await paymentService.mockComplete(req.body);
  res.json({ success: true, message: `Development mode payment ${req.body.outcome}`, data: { payment } });
}

async function list(req, res) {
  const payments = await paymentService.listForUser(req.user.id);
  res.json({ success: true, data: { items: payments } });
}

module.exports = { initiate, verify, mockComplete, list };
