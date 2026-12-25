const { z } = require('zod');

const email = z.string().trim().toLowerCase().email('Enter a valid email address');
const code = z.string().trim().regex(/^\d{6}$/, 'Enter the 6-digit code');
const channel = z.enum(['EMAIL', 'MOBILE']);
const password = z
  .string()
  .min(8, 'Use at least 8 characters')
  .max(72, 'Use at most 72 characters')
  .regex(/[A-Z]/, 'Include a capital letter')
  .regex(/[0-9]/, 'Include a number');
/** Optional; spaces and dashes are dropped. An empty string means "no number". */
const mobile = z
  .string()
  .trim()
  .transform((v) => v.replace(/[\s-]/g, ''))
  .refine((v) => v === '' || /^\+?[0-9]{10,15}$/.test(v), 'Enter 10 to 15 digits, for example +919876543210');

module.exports = {
  mobile,
  registerSchema: z.object({ fullName: z.string().trim().min(2, 'Enter your full name').max(80), email, mobile: mobile.optional(), password }),
  loginSchema: z.object({
    identifier: z.string().trim().min(3, 'Enter your email or mobile number'),
    password: z.string().min(1, 'Enter your password'),
  }),
  forgotPasswordSchema: z.object({ email }),
  resetPasswordSchema: z.object({ email, code, password }),
  sendCodeSchema: z.object({ channel }),
  verifyCodeSchema: z.object({ channel, code }),
};
