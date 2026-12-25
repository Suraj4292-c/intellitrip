const { z } = require('zod');
const { mobile } = require('./authValidators');

const choices = z.array(z.string().trim().min(1).max(40)).max(20).optional();

module.exports = {
  updateProfileSchema: z.object({
    fullName: z.string().trim().min(2, 'Enter your full name').max(80).optional(),
    mobile: mobile.optional(),
    language: z.enum(['en', 'hi', 'mr']).optional(),
  }),
  updatePreferencesSchema: z.object({
    budgetStyle: z.enum(['BUDGET', 'MODERATE', 'LUXURY']).optional(),
    interests: choices,
    foodPreferences: choices,
    travelStyle: z.string().trim().max(40).nullable().optional(),
  }),
};
