const router = require('express').Router();
const controller = require('../controllers/bookingController');
const validate = require('../middleware/validate');
const { requireAuth } = require('../middleware/auth');
const v = require('../validators/bookingValidators');

router.use(requireAuth);
router.post('/', validate(v.createBookingSchema), controller.create);
router.get('/', controller.list);
router.patch('/:id', validate(v.updateBookingSchema), controller.update);
router.delete('/:id', controller.remove);

module.exports = router;
