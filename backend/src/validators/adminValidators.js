const { z } = require('zod');
const { rupees } = require('./common');

const optionalText = (max) => z.string().trim().max(max).nullish().transform((v) => v || null);
const imageUrl = z.union([z.literal(''), z.string().trim().url('Enter a full link').startsWith('https://', 'The link must start with https://')]).nullish().transform((v) => v || null);
const latitude = z.number().min(-90).max(90);
const longitude = z.number().min(-180).max(180);

module.exports = {
  updateUserSchema: z.object({
    isActive: z.boolean().optional(),
    isPremium: z.boolean().optional(),
    role: z.enum(['TRAVELER', 'ADMIN']).optional(),
  }),
  destinationSchema: z.object({
    name: z.string().trim().min(2, 'Enter a name').max(80),
    slug: z.string().trim().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'Use small letters, numbers and dashes'),
    state: optionalText(80),
    description: z.string().trim().min(10, 'Write a sentence or two').max(600),
    bestSeason: optionalText(80),
    avgDailyBudgetInr: rupees.nullish(),
    heroImageUrl: imageUrl,
    imageCredit: optionalText(200),
    latitude,
    longitude,
    tags: z.array(z.string().max(40)).max(8).default([]),
    isFeatured: z.boolean().default(false),
  }),
  placeSchema: z.object({
    destinationId: z.string().uuid('Pick a destination'),
    name: z.string().trim().min(2, 'Enter a name').max(120),
    description: z.string().trim().min(10, 'Write a sentence or two').max(600),
    type: z.enum(['POPULAR', 'HIDDEN_GEM']),
    avgCostInr: rupees.nullish(),
    imageUrl,
    imageCredit: optionalText(200),
    latitude,
    longitude,
    categoryIds: z.array(z.string().uuid()).max(6).default([]),
  }),
};
