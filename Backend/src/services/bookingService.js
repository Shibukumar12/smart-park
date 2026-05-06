const Booking = require('../models/Booking');
const Slot = require('../models/Slot');

const createBooking = async (userId, slotId, duration = 1) => {
    // Check if slot is empty
    const slot = await Slot.findById(slotId);
    if (!slot || slot.status === 'occupied') {
        throw new Error('Slot is not available');
    }

    // Calculate expected exit time
    const entryTime = new Date();
    const expectedExitTime = new Date(entryTime.getTime() + duration * 60 * 60 * 1000);

    // Atomically mark slot as occupied if it was empty
    const updatedSlot = await Slot.findOneAndUpdate(
        { _id: slotId, status: 'empty' },
        { status: 'occupied' },
        { new: true }
    );

    if (!updatedSlot) {
        throw new Error('Slot was taken by someone else');
    }

    try {
        const booking = await Booking.create({
            user_id: userId,
            slot_id: slotId,
            entry_time: entryTime,
            expected_exit_time: expectedExitTime
        });
        return booking._id;
    } catch (error) {
        // Rollback slot status if booking fails
        await Slot.findByIdAndUpdate(slotId, { status: 'empty' });
        throw error;
    }
};

const getUserBookings = async (userId) => {
    return await Booking.find({ user_id: userId }).populate('slot_id');
};

const cancelBooking = async (bookingId) => {
    const booking = await Booking.findById(bookingId);
    if (!booking || booking.status !== 'active') {
        throw new Error('Booking cannot be cancelled');
    }

    booking.status = 'cancelled';
    booking.exit_time = new Date();
    await booking.save();

    await Slot.findByIdAndUpdate(booking.slot_id, { status: 'empty' });
};

module.exports = {
    createBooking,
    getUserBookings,
    cancelBooking
};
