const router = require('express').Router();
const controller = require('../controllers/destinationController');
const validate = require('../middleware/validate');
const { destinationQuery } = require('../validators/queryValidators');

router.get('/', validate(destinationQuery, 'query'), controller.list);
router.get('/categories', controller.listCategories);
router.get('/:slug', controller.getBySlug);

module.exports = router;
