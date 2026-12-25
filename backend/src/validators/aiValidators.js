const { z } = require('zod');

const planRequestSchema = z.object({
  naturalLanguageRequest: z.string().trim().max(2000).optional(),
  destination: z.string().trim().min(1, 'Destination is required'),
  startLocation: z.string().trim().optional(),
  startDate: z.string().trim(),
  endDate: z.string().trim(),
  travelers: z.number().int().min(1).max(30).default(1),
  budgetInr: z.number().int().min(0).optional(),
  tripType: z.string().optional(),
  interests: z.array(z.string()).default([]),
  foodPreferences: z.array(z.string()).default([]),
  accommodationPreferences: z.array(z.string()).default([]),
  activityPreferences: z.array(z.string()).default([]),
  travelStyle: z.string().optional(),
  language: z.enum(['en', 'hi', 'mr']).default('en'),
  saveTrip: z.boolean().default(true),
});

const replanRequestSchema = z.object({
  tripId: z.string().uuid(),
  instruction: z.string().trim().min(2, 'Please describe the change you want'),
  language: z.enum(['en', 'hi', 'mr']).default('en'),
});

module.exports = { planRequestSchema, replanRequestSchema };
