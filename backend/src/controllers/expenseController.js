const expenseService = require('../services/expenseService');

async function create(req, res) {
  res.status(201).json({ success: true, data: { expense: await expenseService.createExpense(req.user.id, req.body) } });
}

async function listForTrip(req, res) {
  res.json({ success: true, data: { items: await expenseService.listForTrip(req.user.id, req.params.tripId) } });
}

async function summary(req, res) {
  res.json({ success: true, data: await expenseService.getSummary(req.user.id, req.params.tripId) });
}

async function settleSplit(req, res) {
  res.json({ success: true, data: { split: await expenseService.settleSplit(req.user.id, req.params.splitId, req.body.isSettled) } });
}

async function remove(req, res) {
  await expenseService.remove(req.user.id, req.params.id);
  res.json({ success: true });
}

module.exports = { create, listForTrip, summary, settleSplit, remove };
