const router = require('express').Router();
const controller = require('../controllers/userController');
const validate = require('../middleware/validate');
const { requireAuth } = require('../middleware/auth');
const { updateProfileSchema, updatePreferencesSchema } = require('../validators/userValidators');

router.use(requireAuth);
router.get('/profile', controller.getProfile);
router.put('/profile', validate(updateProfileSchema), controller.updateProfile);
router.put('/preferences', validate(updatePreferencesSchema), controller.updatePreferences);

module.exports = router;
