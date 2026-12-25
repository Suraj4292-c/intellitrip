const router = require('express').Router();
const controller = require('../controllers/adminController');
const { requireAuth, requireRole } = require('../middleware/auth');

router.use(requireAuth, requireRole('ADMIN'));

router.get('/analytics', controller.analytics);

router.get('/users', controller.listUsers);
router.patch('/users/:id', controller.updateUserStatus);

router.get('/trips', controller.listTrips);

router.get('/bookings', controller.listBookings);
router.patch('/bookings/:id/status', controller.updateBookingStatus);

router.post('/destinations', controller.upsertDestination);
router.delete('/destinations/:id', controller.deleteDestination);

router.post('/places', controller.upsertPlace);
router.delete('/places/:id', controller.deletePlace);

module.exports = router;
