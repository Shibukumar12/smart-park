const express = require('express');
const router = express.Router();
const { getSlots, addSlot, updateStatus, syncSlots } = require('../controllers/slotController');
const { protect } = require('../middleware/authMiddleware');

router.get('/', getSlots);
router.post('/sync', syncSlots); // Accessible to AI backend
router.post('/', protect, addSlot); // Assuming only auth users (admin) can add
router.put('/:id', protect, updateStatus);

module.exports = router;
