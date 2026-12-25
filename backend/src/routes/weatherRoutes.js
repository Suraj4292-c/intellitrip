const router = require('express').Router();
const controller = require('../controllers/weatherController');

router.get('/destination/:slug', controller.forecastByDestination);

module.exports = router;
