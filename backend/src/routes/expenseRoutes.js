const router = require('express').Router();
const controller = require('../controllers/expenseController');
const validate = require('../middleware/validate');
const { requireAuth } = require('../middleware/auth');
const { createExpenseSchema, settleSplitSchema } = require('../validators/expenseValidators');

router.use(requireAuth);
router.post('/', validate(createExpenseSchema), controller.create);
router.get('/trip/:tripId', controller.listForTrip);
router.get('/trip/:tripId/summary', controller.summary);
router.patch('/splits/:splitId', validate(settleSplitSchema), controller.settleSplit);
router.delete('/:id', controller.remove);

module.exports = router;
