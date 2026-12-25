const { z } = require('zod');

const id = z.string().min(1).max(100);

module.exports = { confirmPaymentSchema: z.object({ orderId: id, paymentId: id, signature: z.string().regex(/^[0-9a-f]{64}$/) }) };
