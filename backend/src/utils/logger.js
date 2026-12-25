/* Minimal structured logger - keeps a consistent format without pulling in
 * a heavy dependency like winston/pino for a project this size. */
const level = (process.env.LOG_LEVEL || 'info').toLowerCase();
const levels = { error: 0, warn: 1, info: 2, debug: 3 };

function log(lvl, ...args) {
  if (levels[lvl] > levels[level]) return;
  const ts = new Date().toISOString();
  const tag = `[${ts}] [${lvl.toUpperCase()}]`;
  if (lvl === 'error') console.error(tag, ...args);
  else if (lvl === 'warn') console.warn(tag, ...args);
  else console.log(tag, ...args);
}

module.exports = {
  error: (...a) => log('error', ...a),
  warn: (...a) => log('warn', ...a),
  info: (...a) => log('info', ...a),
  debug: (...a) => log('debug', ...a),
};
