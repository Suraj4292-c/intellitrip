const { z } = require('zod');
const { date, rupees, travelers, withDateOrder } = require('./common');

const language = z.enum(['en', 'hi', 'mr']).default('en');

module.exports = {
  planRequestSchema: withDateOrder(
    z.object({
      destination: z.string().trim().min(2, 'Enter a destination').max(80),
      startLocation: z.string().trim().max(80).optional(),
      startDate: date,
      endDate: date,
      travelers: travelers.default(2),
      budgetInr: rupees.optional(),
      tripType: z.string().trim().max(40).optional(),
      interests: z.array(z.string().max(40)).max(12).default([]),
      notes: z.string().trim().max(1000).optional(),
      language,
    })
  ),
  replanRequestSchema: z.object({
    tripId: z.string().uuid(),
    instruction: z.string().trim().min(2, 'Describe the change you want').max(500),
    language,
  }),
};
