const { z } = require('zod');

const searchSchema = z.object({
  category: z.enum(['FLIGHT', 'HOTEL', 'CAB', 'EXPERIENCE']),
  origin: z.string().optional(),
  destination: z.string().optional(),
  destinationId: z.string().uuid().optional(),
  departureDate: z.string().optional(),
  returnDate: z.string().optional(),
  checkIn: z.string().optional(),
  checkOut: z.string().optional(),
  pickup: z.string().optional(),
  drop: z.string().optional(),
  pickupCoords: z.object({ latitude: z.number(), longitude: z.number() }).optional(),
  dropCoords: z.object({ latitude: z.number(), longitude: z.number() }).optional(),
  category_filter: z.string().optional(),
  adults: z.number().int().min(1).default(1),
  guests: z.number().int().min(1).default(1),
});

const createBookingSchema = z.object({
  tripId: z.string().uuid().optional(),
  category: z.enum(['FLIGHT', 'HOTEL', 'CAB', 'EXPERIENCE']),
  provider: z.string(),
  selectedResult: z.object({}).passthrough(),
  quantity: z.number().int().min(1).default(1),
});

module.exports = { searchSchema, createBookingSchema };
