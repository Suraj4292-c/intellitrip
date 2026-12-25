const router = require('express').Router();
const system = require('../controllers/systemController');

router.get('/health', system.health);
router.get('/features', system.features);
router.use('/auth', require('./authRoutes'));
router.use('/users', require('./userRoutes'));
router.use('/destinations', require('./destinationRoutes'));
router.use('/places', require('./placeRoutes'));
router.use('/ai', require('./aiRoutes'));
router.use('/weather', require('./weatherRoutes'));
router.use('/trips', require('./tripRoutes'));
router.use('/bookings', require('./bookingRoutes'));
router.use('/payments', require('./paymentRoutes'));
router.use('/expenses', require('./expenseRoutes'));
router.use('/emergency', require('./emergencyRoutes'));
router.use('/admin', require('./adminRoutes'));

module.exports = router;
