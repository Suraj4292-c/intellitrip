const prisma = require('../utils/prisma');
const ApiError = require('../utils/ApiError');
const { toSafeUser } = require('../services/authService');

async function updateProfile(req, res) {
  const data = { ...req.body };
  if (data.mobile !== undefined) {
    data.mobile = data.mobile || null;
    if (data.mobile !== req.user.mobile) data.isMobileVerified = false;
    if (data.mobile && (await prisma.user.findFirst({ where: { mobile: data.mobile, id: { not: req.user.id } } }))) {
      throw ApiError.conflict('Another account uses this mobile number.');
    }
  }
  const user = await prisma.user.update({ where: { id: req.user.id }, data, include: { preferences: true } });
  res.json({ success: true, data: { user: toSafeUser(user) } });
}

async function updatePreferences(req, res) {
  const preferences = await prisma.userPreference.upsert({
    where: { userId: req.user.id },
    update: req.body,
    create: { userId: req.user.id, ...req.body },
  });
  res.json({ success: true, data: { preferences } });
}

async function deleteAccount(req, res) {
  await prisma.user.delete({ where: { id: req.user.id } });
  res.json({ success: true });
}

module.exports = { updateProfile, updatePreferences, deleteAccount };
