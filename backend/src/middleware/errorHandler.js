const { ZodError } = require('zod');
const logger = require('../utils/logger');
const ApiError = require('../utils/ApiError');

function notFoundHandler(req, res, next) {
  next(ApiError.notFound(`Route not found: ${req.method} ${req.path}`));
}

/** Turns any error into the same JSON shape, without exposing internals. */
function describe(err) {
  if (err instanceof ZodError) {
    const details = err.issues.map((i) => ({
      path: i.path.join('.'),
      // Zod's own wording ("expected number, received undefined") means nothing to a traveller.
      message: i.message.startsWith('Invalid input') ? 'Fill this in' : i.message,
    }));
    return { status: 400, message: details[0]?.message || 'Check the details and try again.', details };
  }
  if (err instanceof ApiError) return { status: err.statusCode, message: err.message, details: err.details };
  if (err.code === 'P2002') return { status: 409, message: 'That already exists.' };
  if (err.code === 'P2025' || err.code === 'P2003') return { status: 404, message: 'That could not be found.' };
  if (err.name === 'PrismaClientInitializationError') {
    return { status: 503, message: 'The database is not reachable right now. Try again in a minute.' };
  }
  // Malformed or oversized request bodies.
  if (err.status >= 400 && err.status < 500) return { status: err.status, message: 'That request could not be read.' };
  return { status: 500, message: 'Something went wrong on our side. Try again in a minute.' };
}

// eslint-disable-next-line no-unused-vars -- Express recognises error handlers by their four arguments
function errorHandler(err, req, res, next) {
  const { status, message, details } = describe(err);
  if (status >= 500) logger.error(`${req.method} ${req.path}`, err.stack || err.message);
  res.status(status).json({ success: false, message, details });
}

module.exports = { notFoundHandler, errorHandler };
