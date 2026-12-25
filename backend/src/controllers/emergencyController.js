const prisma = require('../utils/prisma');
const logger = require('../utils/logger');
const ApiError = require('../utils/ApiError');
const geo = require('../integrations/geo');

async function listContacts(req, res) {
  const items = await prisma.emergencyContact.findMany({ where: { userId: req.user.id }, orderBy: { createdAt: 'asc' } });
  res.json({ success: true, data: { items } });
}

async function createContact(req, res) {
  const contact = await prisma.emergencyContact.create({ data: { ...req.body, userId: req.user.id } });
  res.status(201).json({ success: true, data: { contact } });
}

async function removeContact(req, res) {
  const { count } = await prisma.emergencyContact.deleteMany({ where: { id: req.params.id, userId: req.user.id } });
  if (!count) throw ApiError.notFound('That contact could not be found.');
  res.json({ success: true });
}

async function nearbyServices(req, res) {
  try {
    res.json({ success: true, data: await geo.findEmergencyServices({ latitude: req.query.lat, longitude: req.query.lng }) });
  } catch (err) {
    logger.warn(`Nearby services failed: ${err.message}`);
    throw ApiError.serviceUnavailable('Nearby hospitals and police stations could not be loaded. Call 112 if you need help now.');
  }
}

module.exports = { listContacts, createContact, removeContact, nearbyServices };
