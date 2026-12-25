const { z } = require('zod');

const createContactSchema = z.object({
  tripId: z.string().uuid().optional(),
  name: z.string().min(1),
  relation: z.string().optional(),
  phone: z.string().min(6),
  isPrimary: z.boolean().default(false),
});

module.exports = { createContactSchema };
