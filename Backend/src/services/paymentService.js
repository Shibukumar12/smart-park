const Payment = require('../models/Payment');

const calculateFee = (entryTime, exitTime) => {
    const entry = new Date(entryTime);
    const exit = new Date(exitTime);
    const diffMs = exit - entry;
    const diffHours = Math.ceil(diffMs / (1000 * 60 * 60));
    const ratePerHour = 10;
    return diffHours * ratePerHour;
};

const processPayment = async (bookingId, amount) => {
    const payment = await Payment.create({
        booking_id: bookingId,
        amount,
        status: 'paid'
    });
    return payment._id;
};

module.exports = {
    calculateFee,
    processPayment
};
