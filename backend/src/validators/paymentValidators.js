const { z } = require('zod');

const createOrderSchema = z.object({
  bookingId: z.string().uuid(),
  method: z.enum(['UPI', 'CARD', 'NETBANKING', 'WALLET']).default('UPI'),
  upiApp: z.enum(['gpay', 'phonepe', 'paytm', 'other']).optional(),
});

const verifyPaymentSchema = z.object({
  paymentRecordId: z.string().uuid(),
  providerOrderId: z.string(),
  providerPaymentId: z.string(),
  providerSignature: z.string().optional(),
});

const mockCompleteSchema = z.object({
  paymentRecordId: z.string().uuid(),
  outcome: z.enum(['success', 'failure']).default('success'),
});

module.exports = { createOrderSchema, verifyPaymentSchema, mockCompleteSchema };
