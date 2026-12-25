const jwt = require('jsonwebtoken');
const config = require('../config/env');
const ApiError = require('../utils/ApiError');
const prisma = require('../utils/prisma');
const { roleFor } = require('../services/plans');

function secret() {
  if (!config.auth.jwtSecret) throw ApiError.serviceUnavailable('Sign-in is not set up on this server (the database is not connected).');
  return config.auth.jwtSecret;
}

const signAccessToken = (user) => jwt.sign({ sub: user.id, tv: user.tokenVersion }, secret(), { expiresIn: config.auth.jwtExpiresIn });

/** Requires a valid bearer token and attaches the account as `req.user`. */
async function requireAuth(req, res, next) {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  if (scheme !== 'Bearer' || !token) throw ApiError.unauthorized('Log in to continue.');

  const key = secret();
  let payload;
  try {
    payload = jwt.verify(token, key, { algorithms: ['HS256'] });
  } catch (_) {
    throw ApiError.unauthorized('Your session has expired. Log in again.');
  }
  const user = await prisma.user.findUnique({ where: { id: payload.sub }, include: { preferences: true } });
  if (!user || !user.isActive || user.tokenVersion !== payload.tv) {
    throw ApiError.unauthorized('Your session has expired. Log in again.');
  }
  req.user = user;
  next();
}

function requireAdmin(req, res, next) {
  if (roleFor(req.user) !== 'ADMIN') throw ApiError.forbidden('Only administrators can do this.');
  next();
}

module.exports = { requireAuth, requireAdmin, signAccessToken };
