const { z } = require('zod');

const createExpenseSchema = z.object({
  tripId: z.string().uuid(),
  category: z.enum(['HOTEL', 'FOOD', 'TRANSPORT', 'ACTIVITIES', 'SHOPPING', 'OTHER']).default('OTHER'),
  title: z.string().min(1),
  amountInr: z.number().positive(),
  notes: z.string().optional(),
  spentAt: z.string().optional(),
  splitType: z.enum(['EQUAL', 'CUSTOM']).default('EQUAL'),
  // For EQUAL: array of tripMemberIds (or 'SELF' for the payer as a user) to split between.
  splitMemberIds: z.array(z.string()).optional(),
  // For CUSTOM: [{ tripMemberId?, userId?, shareAmountInr }]
  customSplits: z
    .array(z.object({ tripMemberId: z.string().optional(), userId: z.string().optional(), shareAmountInr: z.number().min(0) }))
    .optional(),
});

const settleSplitSchema = z.object({ isSettled: z.boolean() });

module.exports = { createExpenseSchema, settleSplitSchema };
