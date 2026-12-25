const router = require('express').Router();
const controller = require('../controllers/authController');
const validate = require('../middleware/validate');
const { requireAuth } = require('../middleware/auth');
const { authLimiter } = require('../middleware/rateLimiter');
const v = require('../validators/authValidators');

router.post('/register', authLimiter, validate(v.registerSchema), controller.register);
router.post('/login', authLimiter, validate(v.loginSchema), controller.login);
router.post('/forgot-password', authLimiter, validate(v.forgotPasswordSchema), controller.forgotPassword);
router.post('/reset-password', authLimiter, validate(v.resetPasswordSchema), controller.resetPassword);
router.post('/send-code', requireAuth, authLimiter, validate(v.sendCodeSchema), controller.sendCode);
router.post('/verify-code', requireAuth, authLimiter, validate(v.verifyCodeSchema), controller.verifyCode);
router.get('/me', requireAuth, controller.me);

module.exports = router;
