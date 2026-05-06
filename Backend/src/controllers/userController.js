const User = require('../models/User');

const getProfile = async (req, res, next) => {
    try {
        const user = req.user; // Set by protect middleware
        res.json(user);
    } catch (error) {
        next(error);
    }
};

const updateProfile = async (req, res, next) => {
    try {
        const { name, email, phone, countryCode, avatar } = req.body;
        const userId = req.user.id;

        const user = await User.findByIdAndUpdate(
            userId,
            { name, email, phone, countryCode, avatar },
            { new: true }
        ).select('-password');

        res.json({ message: 'Profile updated successfully', user });
    } catch (error) {
        next(error);
    }
};

module.exports = { getProfile, updateProfile };
