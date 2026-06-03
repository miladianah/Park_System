const router = require('express').Router();
const { getMyPayments, getAll, updateStatus } = require('../controllers/paymentController');
const { authenticate, requireAdmin } = require('../middleware/authMiddleware');

router.get('/my', authenticate, getMyPayments);
router.get('/all', authenticate, requireAdmin, getAll);
router.patch('/:id/status', authenticate, requireAdmin, updateStatus);

module.exports = router;
