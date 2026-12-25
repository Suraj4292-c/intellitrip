const { z } = require('zod');

/** What the planner must return. Model output is never trusted until it fits this. */
const text = z.string().nullish().transform((v) => v || '');
const coordinate = (limit) => z.number().min(-limit).max(limit).nullish().catch(null).transform((v) => v ?? null);

const ActivitySchema = z.object({
  name: z.string().min(1),
  description: text,
  location: text,
  latitude: coordinate(90),
  longitude: coordinate(180),
  startTime: text,
  duration: text,
  estimatedCost: z.coerce.number().min(0).catch(0),
  category: text,
  type: z.enum(['popular', 'hidden_gem', 'custom']).catch('custom'),
  placeId: z.string().nullish(),
  weatherNote: z.string().nullish(),
});

const ItinerarySchema = z.object({
  tripTitle: z.string().min(1),
  summary: text,
  estimatedBudget: z.coerce.number().min(0),
  days: z.array(z.object({ title: text, activities: z.array(ActivitySchema).min(1) })).min(1),
});

module.exports = { ItinerarySchema };
