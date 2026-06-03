const router = require('express').Router();
const { getReport } = require('../controllers/reportController');
const { authenticate, requireAdmin } = require('../middleware/authMiddleware');

router.get('/', authenticate, requireAdmin, getReport);

module.exports = router;
