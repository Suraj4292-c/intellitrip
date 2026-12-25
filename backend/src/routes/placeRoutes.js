const router = require('express').Router();
const controller = require('../controllers/placeController');
const { requireAuth } = require('../middleware/auth');

router.get('/saved', requireAuth, controller.listSaved);
router.get('/', controller.list);
router.get('/:id', controller.getById);
router.post('/save', requireAuth, controller.savePlace);
router.delete('/save/:placeId', requireAuth, controller.unsavePlace);

module.exports = router;
