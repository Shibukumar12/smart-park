const bookingService = require('../services/bookingService');
const { autoReleaseExpiredBookings } = require('../services/autoReleaseService');

const bookSlot = async (req, res, next) => {
    try {
        const { slot_id, duration } = req.body;
        const userId = req.user.id;
        const id = await bookingService.createBooking(userId, slot_id, duration);
        res.status(201).json({ message: 'Booking successful', bookingId: id });
    } catch (error) {
        next(error);
    }
};

const getMyBookings = async (req, res, next) => {
    try {
        await autoReleaseExpiredBookings();
        const userId = req.user.id;
        const bookings = await bookingService.getUserBookings(userId);
        res.json(bookings);
    } catch (error) {
        next(error);
    }
};

const cancelMyBooking = async (req, res, next) => {
    try {
        const { id } = req.params;
        await bookingService.cancelBooking(id);
        res.json({ message: 'Booking cancelled' });
    } catch (error) {
        next(error);
    }
};

module.exports = { bookSlot, getMyBookings, cancelMyBooking };
