const express = require('express');
const router = express.Router();
const { saveMessage, getMessages } = require('../controllers/messageController');

// Route to save a new message
router.post('/message', saveMessage);

// Route to get all messages
router.get('/messages', getMessages);

module.exports = router;
