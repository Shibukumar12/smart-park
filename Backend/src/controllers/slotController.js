const slotService = require('../services/slotService');
const { autoReleaseExpiredBookings } = require('../services/autoReleaseService');

const getSlots = async (req, res, next) => {
    try {
        await autoReleaseExpiredBookings();
        const slots = await slotService.getAllSlots();
        res.json(slots);
    } catch (error) {
        next(error);
    }
};

const addSlot = async (req, res, next) => {
    try {
        const { slot_number } = req.body;
        if (!slot_number) {
            return res.status(400).json({ message: 'Slot number is required' });
        }
        const id = await slotService.createSlot(slot_number);
        res.status(201).json({ message: 'Slot created', id });
    } catch (error) {
        next(error);
    }
};

const updateStatus = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { status } = req.body;
        if (!['empty', 'occupied'].includes(status)) {
            return res.status(400).json({ message: 'Invalid status' });
        }
        await slotService.updateSlotStatus(id, status);
        res.json({ message: 'Slot status updated' });
    } catch (error) {
        next(error);
    }
};

const syncSlots = async (req, res, next) => {
    try {
        const { empty, occupied } = req.body;
        
        if (typeof empty !== 'number' || typeof occupied !== 'number') {
            return res.status(400).json({ message: 'Missing or invalid empty/occupied counts' });
        }
        
        const Slot = require('../models/Slot');
        await Slot.deleteMany({});
        
        const newSlots = [];
        let slotNum = 1;
        
        // Add available slots
        for (let i = 0; i < empty; i++) {
            newSlots.push({
                slot_number: `A${slotNum++}`,
                status: 'empty',
                type: 'standard',
                floor: 'Level 1'
            });
        }
        
        // Add occupied slots
        for (let i = 0; i < occupied; i++) {
            newSlots.push({
                slot_number: `A${slotNum++}`,
                status: 'occupied',
                type: 'standard',
                floor: 'Level 1'
            });
        }
        
        if (newSlots.length > 0) {
            await Slot.insertMany(newSlots);
        }
        
        res.json({ message: 'Slots synchronized successfully', total: newSlots.length });
    } catch (error) {
        next(error);
    }
};

module.exports = { getSlots, addSlot, updateStatus, syncSlots };
