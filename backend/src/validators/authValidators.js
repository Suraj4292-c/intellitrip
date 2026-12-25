const { z } = require('zod');

const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .regex(/[A-Z]/, 'Password must contain an uppercase letter')
  .regex(/[0-9]/, 'Password must contain a number');

const registerSchema = z
  .object({
    fullName: z.string().trim().min(2, 'Full name is required'),
    email: z.string().trim().toLowerCase().email('Invalid email address'),
    mobile: z
      .string()
      .trim()
      .regex(/^\+?[0-9]{10,15}$/, 'Invalid mobile number (use E.164 format e.g. +919876543210)'),
    password: passwordSchema,
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

const sendEmailOtpSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  purpose: z.enum(['REGISTRATION', 'LOGIN', 'PASSWORD_RESET']).optional(),
});

const sendMobileOtpSchema = z.object({
  mobile: z.string().trim().regex(/^\+?[0-9]{10,15}$/),
  purpose: z.enum(['REGISTRATION', 'LOGIN', 'PASSWORD_RESET']).optional(),
});

const verifyOtpSchema = z.object({
  destination: z.string().trim(),
  channel: z.enum(['EMAIL', 'MOBILE']),
  code: z.string().trim().min(4).max(8),
  purpose: z.enum(['REGISTRATION', 'LOGIN', 'PASSWORD_RESET']).optional(),
});

const loginSchema = z.object({
  identifier: z.string().trim().min(3, 'Email or mobile is required'),
  password: z.string().min(1, 'Password is required'),
});

module.exports = {
  registerSchema,
  sendEmailOtpSchema,
  sendMobileOtpSchema,
  verifyOtpSchema,
  loginSchema,
};
