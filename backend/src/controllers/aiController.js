const aiService = require('../ai/aiService');

async function plan(req, res) {
  res.status(201).json({ success: true, data: await aiService.planTrip(req.user, req.body) });
}

async function replan(req, res) {
  res.json({ success: true, data: await aiService.refineTrip(req.user, req.body) });
}

module.exports = { plan, replan };
