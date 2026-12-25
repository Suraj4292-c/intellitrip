const { z } = require('zod');
const { daysBetween } = require('../utils/dates');

const MAX_TRIP_DAYS = 60;

const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Pick a valid date').refine((v) => !Number.isNaN(Date.parse(v)), 'Pick a valid date');
/** Money is whole rupees and must fit the database's integer column. */
const rupees = z.number().int('Use whole rupees').min(0).max(100000000, 'That amount is too large');

/** Adds the start/end rules to any object schema that has both dates. */
const withDateOrder = (schema) =>
  schema
    .refine((v) => !v.startDate || !v.endDate || v.endDate >= v.startDate, { path: ['endDate'], message: 'The end date is before the start date' })
    .refine((v) => !v.startDate || !v.endDate || daysBetween(v.startDate, v.endDate) <= MAX_TRIP_DAYS, {
      path: ['endDate'],
      message: `Trips can be up to ${MAX_TRIP_DAYS} days long`,
    });

module.exports = { date, rupees, withDateOrder, travelers: z.number().int().min(1, 'At least 1 traveller').max(30, 'Up to 30 travellers') };
