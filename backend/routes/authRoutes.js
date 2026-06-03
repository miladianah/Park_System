const router = require('express').Router();
const { signup, login, getProfile } = require('../controllers/authController');
const { authenticate } = require('../middleware/authMiddleware');

router.post('/signup', signup);
router.post('/login', login);
router.get('/profile', authenticate, getProfile);

module.exports = router;
