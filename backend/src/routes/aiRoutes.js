const router = require('express').Router();
const controller = require('../controllers/aiController');
const validate = require('../middleware/validate');
const { requireAuth } = require('../middleware/auth');
const { aiLimiter } = require('../middleware/rateLimiter');
const { planRequestSchema, replanRequestSchema } = require('../validators/aiValidators');

router.post('/plan', requireAuth, aiLimiter, validate(planRequestSchema), controller.plan);
router.post('/replan', requireAuth, aiLimiter, validate(replanRequestSchema), controller.replan);

module.exports = router;
