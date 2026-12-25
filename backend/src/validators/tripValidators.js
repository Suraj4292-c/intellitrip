const { z } = require('zod');

const createTripSchema = z.object({
  title: z.string().min(1),
  destinationId: z.string().uuid().optional(),
  startLocation: z.string().optional(),
  startDate: z.string(),
  endDate: z.string(),
  travelers: z.number().int().min(1).default(1),
  budgetInr: z.number().int().min(0).optional(),
  tripType: z.string().optional(),
  interests: z.array(z.string()).default([]),
});

const updateTripSchema = z.object({
  title: z.string().min(1).optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  travelers: z.number().int().min(1).optional(),
  budgetInr: z.number().int().min(0).optional(),
  status: z.enum(['DRAFT', 'PLANNED', 'ONGOING', 'COMPLETED', 'CANCELLED']).optional(),
  interests: z.array(z.string()).optional(),
});

const addMemberSchema = z.object({
  name: z.string().min(1),
  email: z.string().email().optional(),
});

module.exports = { createTripSchema, updateTripSchema, addMemberSchema };
