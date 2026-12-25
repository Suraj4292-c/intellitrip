const prisma = require('../utils/prisma');
const { toSafeUser } = require('../services/authService');

async function getProfile(req, res) {
  const user = await prisma.user.findUnique({ where: { id: req.user.id }, include: { preferences: true } });
  res.json({ success: true, data: { user: toSafeUser(user) } });
}

async function updateProfile(req, res) {
  const user = await prisma.user.update({ where: { id: req.user.id }, data: req.body, include: { preferences: true } });
  res.json({ success: true, message: 'Profile updated', data: { user: toSafeUser(user) } });
}

async function updatePreferences(req, res) {
  const preferences = await prisma.userPreference.upsert({
    where: { userId: req.user.id },
    update: req.body,
    create: { userId: req.user.id, ...req.body },
  });
  res.json({ success: true, message: 'Preferences updated', data: { preferences } });
}

module.exports = { getProfile, updateProfile, updatePreferences };
