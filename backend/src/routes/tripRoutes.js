const router = require('express').Router();
const controller = require('../controllers/tripController');
const validate = require('../middleware/validate');
const { requireAuth } = require('../middleware/auth');
const v = require('../validators/tripValidators');

router.use(requireAuth);
router.post('/', validate(v.createTripSchema), controller.create);
router.get('/', controller.list);
router.get('/:id', controller.getById);
router.put('/:id', validate(v.updateTripSchema), controller.update);
router.delete('/:id', controller.remove);
router.post('/:id/members', validate(v.addMemberSchema), controller.addMember);
router.delete('/:id/members/:memberId', controller.removeMember);
router.post('/:id/places', validate(v.addPlaceSchema), controller.addPlace);
router.delete('/:id/items/:itemId', controller.removeItem);
router.get('/:id/export/pdf', controller.exportPdf);

module.exports = router;
