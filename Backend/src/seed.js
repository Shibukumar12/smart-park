const mongoose = require('mongoose');
const Slot = require('./models/Slot');
require('dotenv').config();

const seedSlots = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to MongoDB for seeding...');

        // Clear existing slots
        await Slot.deleteMany({});

        const slots = [];
        const sections = ['A', 'B', 'C'];
        sections.forEach(section => {
            for (let i = 1; i <= 10; i++) {
                slots.push({
                    slot_number: `${section}${i}`,
                    status: Math.random() > 0.8 ? 'occupied' : 'empty'
                });
            }
        });

        await Slot.insertMany(slots);
        console.log(`✅ Successfully seeded ${slots.length} parking slots`);
        process.exit();
    } catch (error) {
        console.error('❌ Seeding failed:', error);
        process.exit(1);
    }
};

seedSlots();
