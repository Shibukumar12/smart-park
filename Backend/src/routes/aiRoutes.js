const express = require('express');
const router = express.Router();
const { updateSlotsFromAI } = require('../controllers/aiController');

// This endpoint might be called by an external script, 
// possibly secured by a simple API key or just internal access.
router.post('/update-slots', updateSlotsFromAI);

module.exports = router;
