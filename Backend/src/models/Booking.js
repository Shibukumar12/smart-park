const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    slot_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Slot', required: true },
    entry_time: { type: Date, default: Date.now },
    exit_time: { type: Date },
    expected_exit_time: { type: Date },
    status: { type: String, enum: ['active', 'cancelled', 'completed'], default: 'active' }
}, { timestamps: true });

module.exports = mongoose.model('Booking', bookingSchema);
