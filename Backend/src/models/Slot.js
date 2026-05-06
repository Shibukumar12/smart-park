const mongoose = require('mongoose');

const slotSchema = new mongoose.Schema({
    slot_number: { type: String, required: true, unique: true },
    status: { type: String, enum: ['empty', 'occupied'], default: 'empty' }
}, { timestamps: true });

module.exports = mongoose.model('Slot', slotSchema);
