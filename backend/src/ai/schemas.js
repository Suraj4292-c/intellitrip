const { z } = require('zod');

/** Structured itinerary contract Gemini (or the dev fallback) must produce.
 * This is the single source of truth validated with Zod - we never trust
 * raw model output blindly. */
const ActivitySchema = z.object({
  name: z.string().min(1),
  description: z.string().default(''),
  location: z.string().default(''),
  latitude: z.number().min(-90).max(90).nullable().default(null),
  longitude: z.number().min(-180).max(180).nullable().default(null),
  startTime: z.string().default(''),
  duration: z.string().default(''),
  estimatedCost: z.number().min(0).default(0),
  category: z.string().default('general'),
  type: z.enum(['popular', 'hidden_gem', 'custom']).default('popular'),
  placeId: z.string().uuid().nullable().optional(),
  weatherNote: z.string().nullable().optional(),
});

const DaySchema = z.object({
  day: z.number().int().min(1),
  date: z.string().optional(),
  title: z.string().default(''),
  weatherSummary: z.string().nullable().optional(),
  activities: z.array(ActivitySchema).default([]),
});

const ItinerarySchema = z.object({
  tripTitle: z.string().min(1),
  summary: z.string().default(''),
  destination: z.string().default(''),
  startLocation: z.string().nullable().optional(),
  estimatedBudget: z.number().min(0),
  currency: z.string().default('INR'),
  travelers: z.number().int().min(1).default(1),
  days: z.array(DaySchema).min(1),
  hiddenGemsCount: z.number().int().min(0).optional(),
  aiProvider: z.string().optional(),
  notes: z.string().optional(),
});

module.exports = { ItinerarySchema, DaySchema, ActivitySchema };
