const router = require('express').Router();
const controller = require('../controllers/tripController');
const validate = require('../middleware/validate');
const { requireAuth } = require('../middleware/auth');
const { createTripSchema, updateTripSchema, addMemberSchema } = require('../validators/tripValidators');

router.use(requireAuth);
router.post('/', validate(createTripSchema), controller.create);
router.get('/', controller.list);
router.get('/:id', controller.getById);
router.put('/:id', validate(updateTripSchema), controller.update);
router.delete('/:id', controller.remove);
router.post('/:id/members', validate(addMemberSchema), controller.addMember);
router.post('/:id/places', controller.addPlace);
router.get('/:id/export/pdf', controller.exportPdf);

module.exports = router;
