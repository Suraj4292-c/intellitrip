const router = require('express').Router();
const controller = require('../controllers/weatherController');

router.get('/current', controller.currentByCoords);
router.get('/forecast', controller.forecastByCoords);
router.get('/destination/:slug', controller.forecastByDestination);

module.exports = router;
