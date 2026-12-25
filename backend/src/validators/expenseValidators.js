const { z } = require('zod');
const { date, rupees } = require('./common');

const person = z.union([z.literal('me'), z.string().uuid()]);

module.exports = {
  createExpenseSchema: z.object({
    tripId: z.string().uuid(),
    category: z.enum(['HOTEL', 'FOOD', 'TRANSPORT', 'ACTIVITIES', 'SHOPPING', 'OTHER']).default('OTHER'),
    title: z.string().trim().min(1, 'Say what this was for').max(120),
    amountInr: rupees.min(1, 'Enter an amount'),
    notes: z.string().trim().max(500).optional(),
    spentAt: date.optional(),
    paidBy: person.default('me'),
    // Equal shares between these people; everyone on the trip when left out.
    splitBetween: z.array(person).min(1, 'Pick at least one person').optional(),
    // Exact shares instead of an equal split.
    customSplits: z.array(z.object({ person, shareAmountInr: rupees })).min(1).optional(),
  }),
  settleSplitSchema: z.object({ isSettled: z.boolean() }),
};
