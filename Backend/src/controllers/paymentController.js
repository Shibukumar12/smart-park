const paymentService = require('../services/paymentService');
const Booking = require('../models/Booking');

const createPayment = async (req, res, next) => {
    try {
        const { bookingId } = req.body;

        const booking = await Booking.findById(bookingId);
        if (!booking) {
            return res.status(404).json({ message: 'Booking not found' });
        }

        const exitTime = booking.exit_time || new Date();
        
        const amount = paymentService.calculateFee(booking.entry_time, exitTime);
        const paymentId = await paymentService.processPayment(bookingId, amount);

        // Update booking status and release slot
        booking.status = 'completed';
        booking.exit_time = exitTime;
        await booking.save();

        const Slot = require('../models/Slot');
        await Slot.findByIdAndUpdate(booking.slot_id, { status: 'empty' });

        res.json({
            message: 'Payment processed successfully and slot released',
            paymentId,
            amount
        });
    } catch (error) {
        next(error);
    }
};

module.exports = { createPayment };
