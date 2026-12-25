const router = require('express').Router();
const controller = require('../controllers/bookingController');
const validate = require('../middleware/validate');
const { requireAuth } = require('../middleware/auth');
const { searchSchema, createBookingSchema } = require('../validators/bookingValidators');

router.use(requireAuth);
router.post('/search', validate(searchSchema), controller.search);
router.post('/', validate(createBookingSchema), controller.create);
router.get('/', controller.list);
router.get('/:id', controller.getById);
router.post('/:id/cancel', controller.cancel);

module.exports = router;
