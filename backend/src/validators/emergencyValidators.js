const { z } = require('zod');
const { mobile } = require('./authValidators');

module.exports = {
  createContactSchema: z.object({
    name: z.string().trim().min(1, 'Enter a name').max(80),
    relation: z.string().trim().max(40).optional(),
    phone: mobile.refine((v) => v !== '', 'Enter a phone number'),
  }),
};
