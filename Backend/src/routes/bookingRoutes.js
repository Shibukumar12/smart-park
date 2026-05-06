const express = require('express');
const router = express.Router();
const { bookSlot, getMyBookings, cancelMyBooking } = require('../controllers/bookingController');
const { protect } = require('../middleware/authMiddleware');

router.post('/', protect, bookSlot);
router.get('/user', protect, getMyBookings);
router.delete('/:id', protect, cancelMyBooking);

module.exports = router;
