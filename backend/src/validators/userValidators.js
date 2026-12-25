const { z } = require('zod');

const updateProfileSchema = z.object({
  fullName: z.string().min(2).optional(),
  language: z.enum(['en', 'hi', 'mr']).optional(),
  profilePhotoUrl: z.string().url().optional(),
});

const updatePreferencesSchema = z.object({
  budgetStyle: z.enum(['BUDGET', 'MODERATE', 'LUXURY']).optional(),
  interests: z.array(z.string()).optional(),
  foodPreferences: z.array(z.string()).optional(),
  accommodationPrefs: z.array(z.string()).optional(),
  activityPrefs: z.array(z.string()).optional(),
  travelStyle: z.string().optional(),
  favoriteDestinationIds: z.array(z.string()).optional(),
});

module.exports = { updateProfileSchema, updatePreferencesSchema };
