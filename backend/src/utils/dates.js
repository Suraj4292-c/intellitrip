const DAY_MS = 86400000;

/** Trip dates are calendar days, stored as midnight UTC. */
const addDays = (date, days) => new Date(new Date(date).getTime() + days * DAY_MS);
const toDateString = (date) => new Date(date).toISOString().slice(0, 10);
const daysBetween = (start, end) => Math.round((new Date(end) - new Date(start)) / DAY_MS) + 1;

module.exports = { addDays, toDateString, daysBetween };
