const router = require('express').Router();
const controller = require('../controllers/authController');
const validate = require('../middleware/validate');
const { requireAuth } = require('../middleware/auth');
const { authLimiter } = require('../middleware/rateLimiter');
const {
  registerSchema,
  sendEmailOtpSchema,
  sendMobileOtpSchema,
  verifyOtpSchema,
  loginSchema,
} = require('../validators/authValidators');

router.post('/register', authLimiter, validate(registerSchema), controller.register);
router.post('/send-email-otp', authLimiter, validate(sendEmailOtpSchema), controller.sendEmailOtp);
router.post('/send-mobile-otp', authLimiter, validate(sendMobileOtpSchema), controller.sendMobileOtp);
router.post('/verify-otp', authLimiter, validate(verifyOtpSchema), controller.verifyOtp);
router.post('/login', authLimiter, validate(loginSchema), controller.login);
router.post('/logout', requireAuth, controller.logout);
router.get('/me', requireAuth, controller.me);

module.exports = router;
