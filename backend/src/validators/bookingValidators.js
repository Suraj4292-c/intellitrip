const { z } = require('zod');
const { date, rupees, withDateOrder } = require('./common');

const shortText = z.string().trim().max(120).optional();

module.exports = {
  createBookingSchema: withDateOrder(
    z.object({
      tripId: z.string().uuid().optional(),
      category: z.enum(['FLIGHT', 'TRAIN', 'HOTEL', 'CAB', 'EXPERIENCE']),
      title: z.string().trim().min(1, 'Name this booking').max(120),
      provider: shortText,
      reference: shortText,
      amountInr: rupees.optional(),
      startDate: date.optional(),
      endDate: date.optional(),
      notes: z.string().trim().max(500).optional(),
    })
  ),
  updateBookingSchema: z.object({ status: z.enum(['CONFIRMED', 'CANCELLED']) }),
};
