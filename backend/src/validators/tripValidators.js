const { z } = require('zod');
const { date, rupees, travelers, withDateOrder } = require('./common');

const optionalEmail = z.union([z.literal(''), z.string().trim().toLowerCase().email('Enter a valid email address')]).optional();

module.exports = {
  createTripSchema: withDateOrder(
    z.object({
      title: z.string().trim().min(1, 'Name your trip').max(120),
      destinationId: z.string().uuid().optional(),
      startDate: date,
      endDate: date,
      travelers: travelers.default(1),
      budgetInr: rupees.optional(),
    })
  ),
  updateTripSchema: z.object({
    title: z.string().trim().min(1, 'Name your trip').max(120).optional(),
    travelers: travelers.optional(),
    budgetInr: rupees.nullable().optional(),
    status: z.enum(['DRAFT', 'PLANNED', 'ONGOING', 'COMPLETED', 'CANCELLED']).optional(),
  }),
  addMemberSchema: z.object({ name: z.string().trim().min(1, 'Enter a name').max(80), email: optionalEmail }),
  addPlaceSchema: z.object({ placeId: z.string().uuid(), dayNumber: z.number().int().min(1).default(1) }),
};
