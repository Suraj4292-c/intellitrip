const router = require('express').Router();
const controller = require('../controllers/paymentController');
const validate = require('../middleware/validate');
const { requireAuth } = require('../middleware/auth');
const { createOrderSchema, verifyPaymentSchema, mockCompleteSchema } = require('../validators/paymentValidators');

router.use(requireAuth);
router.post('/initiate', validate(createOrderSchema), controller.initiate);
router.post('/verify', validate(verifyPaymentSchema), controller.verify);
router.post('/mock-complete', validate(mockCompleteSchema), controller.mockComplete);
router.get('/', controller.list);

module.exports = router;
