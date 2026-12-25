const router = require('express').Router();
const controller = require('../controllers/adminController');
const validate = require('../middleware/validate');
const { requireAuth, requireAdmin } = require('../middleware/auth');
const { pageQuery } = require('../validators/queryValidators');
const v = require('../validators/adminValidators');

router.use(requireAuth, requireAdmin);
router.get('/analytics', controller.analytics);
router.get('/users', validate(pageQuery, 'query'), controller.listUsers);
router.patch('/users/:id', validate(v.updateUserSchema), controller.updateUser);
router.get('/trips', validate(pageQuery, 'query'), controller.listTrips);
router.post('/destinations', validate(v.destinationSchema), controller.createDestination);
router.put('/destinations/:id', validate(v.destinationSchema), controller.updateDestination);
router.delete('/destinations/:id', controller.deleteDestination);
router.post('/places', validate(v.placeSchema), controller.createPlace);
router.put('/places/:id', validate(v.placeSchema), controller.updatePlace);
router.delete('/places/:id', controller.deletePlace);

module.exports = router;
