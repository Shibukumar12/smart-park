const Slot = require('../models/Slot');

const getAllSlots = async () => {
    return await Slot.find();
};

const createSlot = async (slotNumber) => {
    const slot = await Slot.create({ slot_number: slotNumber });
    return slot._id;
};

const updateSlotStatus = async (id, status) => {
    await Slot.findByIdAndUpdate(id, { status });
};

module.exports = {
    getAllSlots,
    createSlot,
    updateSlotStatus
};
