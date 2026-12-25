const router = require('express').Router();
const controller = require('../controllers/emergencyController');
const validate = require('../middleware/validate');
const { requireAuth } = require('../middleware/auth');
const { createContactSchema } = require('../validators/emergencyValidators');

router.use(requireAuth);
router.get('/contacts', controller.listContacts);
router.post('/contacts', validate(createContactSchema), controller.createContact);
router.delete('/contacts/:id', controller.removeContact);
router.get('/nearby', controller.nearbyServices);

module.exports = router;
