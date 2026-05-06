const pool = require('../config/db');

const updateSlotsFromAI = async (req, res, next) => {
    try {
        const data = req.body; // e.g., { "slot1": "occupied", "slot2": "empty" }

        const promises = Object.entries(data).map(([slotNumber, status]) => {
            return pool.execute(
                'UPDATE slots SET status = ? WHERE slot_number = ?',
                [status, slotNumber]
            );
        });

        await Promise.all(promises);

        res.json({ message: 'Slots updated successfully from AI' });
    } catch (error) {
        next(error);
    }
};

module.exports = { updateSlotsFromAI };
