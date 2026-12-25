const prisma = require('../utils/prisma');
const ApiError = require('../utils/ApiError');
const mapsProvider = require('../integrations/mapsProvider');

// National emergency numbers valid across India (single, unified helplines).
// These are official public numbers, not hardcoded per-city guesses.
const INDIA_NATIONAL_HELPLINES = [
  { name: 'National Emergency Number (Police / Fire / Ambulance)', phone: '112' },
  { name: 'Police', phone: '100' },
  { name: 'Fire', phone: '101' },
  { name: 'Ambulance', phone: '102' },
  { name: 'Women Helpline', phone: '1091' },
  { name: 'Tourist Helpline (Ministry of Tourism)', phone: '1363' },
  { name: 'Disaster Management', phone: '108' },
];

async function listContacts(req, res) {
  const { tripId } = req.query;
  const where = { userId: req.user.id };
  if (tripId) where.tripId = tripId;
  const contacts = await prisma.emergencyContact.findMany({ where, orderBy: [{ isPrimary: 'desc' }, { createdAt: 'asc' }] });
  res.json({ success: true, data: { items: contacts, nationalHelplines: INDIA_NATIONAL_HELPLINES } });
}

async function createContact(req, res) {
  const contact = await prisma.emergencyContact.create({ data: { userId: req.user.id, ...req.body } });
  res.status(201).json({ success: true, data: { contact } });
}

async function removeContact(req, res) {
  const contact = await prisma.emergencyContact.findFirst({ where: { id: req.params.id, userId: req.user.id } });
  if (!contact) throw ApiError.notFound('Contact not found');
  await prisma.emergencyContact.delete({ where: { id: contact.id } });
  res.json({ success: true, message: 'Contact removed' });
}

/** Nearby hospitals / police stations via Google Places text search (real when configured, empty+labelled otherwise). */
async function nearbyServices(req, res) {
  const { lat, lng } = req.query;
  if (!lat || !lng) throw ApiError.badRequest('lat and lng are required');
  const coords = { latitude: parseFloat(lat), longitude: parseFloat(lng) };

  const [hospitals, police] = await Promise.all([
    mapsProvider.searchPlaces('hospital', coords),
    mapsProvider.searchPlaces('police station', coords),
  ]);

  res.json({
    success: true,
    message:
      hospitals.provider === 'mock'
        ? 'GOOGLE_MAPS_API_KEY not configured — showing national helplines only, no live nearby-places lookup available in DEVELOPMENT MODE.'
        : 'Live nearby services from Google Places',
    data: { hospitals: hospitals.results, police: police.results, nationalHelplines: INDIA_NATIONAL_HELPLINES },
  });
}

module.exports = { listContacts, createContact, removeContact, nearbyServices };
