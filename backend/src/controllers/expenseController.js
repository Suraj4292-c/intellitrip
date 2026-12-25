const expenseService = require('../services/expenseService');

async function create(req, res) {
  const expense = await expenseService.createExpense({ userId: req.user.id, ...req.body });
  res.status(201).json({ success: true, message: 'Expense recorded', data: { expense } });
}

async function listForTrip(req, res) {
  const items = await expenseService.listForTrip(req.user.id, req.params.tripId);
  res.json({ success: true, data: { items } });
}

async function summary(req, res) {
  const summaryData = await expenseService.getSummary(req.user.id, req.params.tripId);
  res.json({ success: true, data: summaryData });
}

async function settleSplit(req, res) {
  const split = await expenseService.settleSplit(req.user.id, req.params.splitId, req.body.isSettled);
  res.json({ success: true, data: { split } });
}

async function remove(req, res) {
  await expenseService.remove(req.user.id, req.params.id);
  res.json({ success: true, message: 'Expense deleted' });
}

module.exports = { create, listForTrip, summary, settleSplit, remove };
