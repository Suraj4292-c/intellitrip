const router = require('express').Router();
const controller = require('../controllers/placeController');
const validate = require('../middleware/validate');
const { requireAuth } = require('../middleware/auth');
const { placeQuery } = require('../validators/queryValidators');

router.get('/', validate(placeQuery, 'query'), controller.list);
router.get('/saved', requireAuth, controller.listSaved);
router.put('/saved/:placeId', requireAuth, controller.save);
router.delete('/saved/:placeId', requireAuth, controller.unsave);

module.exports = router;
