const router = require('express').Router();
const { getAll, getById, create, update, remove } = require('../controllers/facilityController');
const { authenticate, requireAdmin } = require('../middleware/authMiddleware');

router.get('/', getAll);
router.get('/:id', getById);
router.post('/', authenticate, requireAdmin, create);
router.put('/:id', authenticate, requireAdmin, update);
router.delete('/:id', authenticate, requireAdmin, remove);

module.exports = router;
