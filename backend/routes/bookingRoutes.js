const router = require('express').Router();
const { getMyBookings, getAll, create, update, cancel, getDashboardStats } = require('../controllers/bookingController');
const { authenticate, requireAdmin } = require('../middleware/authMiddleware');

router.get('/my', authenticate, getMyBookings);
router.get('/stats', authenticate, requireAdmin, getDashboardStats);
router.get('/all', authenticate, requireAdmin, getAll);
router.post('/', authenticate, create);
router.put('/:id', authenticate, update);
router.patch('/:id/cancel', authenticate, cancel);

module.exports = router;
