const router = require('express').Router();
const controller = require('../controllers/paymentController');
const validate = require('../middleware/validate');
const { requireAuth } = require('../middleware/auth');
const { confirmPaymentSchema } = require('../validators/paymentValidators');

router.use(requireAuth);
router.post('/premium/order', controller.createOrder);
router.post('/premium/confirm', validate(confirmPaymentSchema), controller.confirm);

module.exports = router;
