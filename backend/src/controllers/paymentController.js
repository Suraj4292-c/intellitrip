const premiumService = require('../services/premiumService');
const { toSafeUser } = require('../services/authService');

async function createOrder(req, res) {
  res.status(201).json({ success: true, data: await premiumService.createOrder(req.user) });
}

async function confirm(req, res) {
  res.json({ success: true, data: { user: toSafeUser(await premiumService.confirmPayment(req.user, req.body)) } });
}

module.exports = { createOrder, confirm };
