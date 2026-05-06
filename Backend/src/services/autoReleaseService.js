const Booking = require('../models/Booking');
const Slot = require('../models/Slot');

/**
 * Checks for all active bookings that have passed their expected exit time,
 * marks them as completed, and releases the associated slots.
 */
const autoReleaseExpiredBookings = async () => {
    try {
        const now = new Date();
        
        // Find all active bookings that have expired
        const expiredBookings = await Booking.find({
            status: 'active',
            expected_exit_time: { $lt: now }
        });

        if (expiredBookings.length === 0) return;

        console.log(`🕒 Auto-release: Found ${expiredBookings.length} expired bookings.`);

        for (const booking of expiredBookings) {
            // Mark booking as completed
            booking.status = 'completed';
            booking.exit_time = now;
            await booking.save();

            // Mark slot as empty
            await Slot.findByIdAndUpdate(booking.slot_id, { status: 'empty' });
            
            console.log(`✅ Auto-released slot for booking ${booking._id}`);
        }
    } catch (error) {
        console.error('❌ Auto-release error:', error);
    }
};

module.exports = { autoReleaseExpiredBookings };
