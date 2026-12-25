const router = require('express').Router();
const controller = require('../controllers/destinationController');

router.get('/', controller.list);
router.get('/categories', controller.listCategories);
router.get('/:slug', controller.getBySlug);

module.exports = router;
