const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  sender: {
    type: String,
    required: true,
  },
  receiver: {
    type: String,
    required: true,
  },
  content: {
    type: String,
    required: true,
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
  room: {
    type: String,
    required: true, // to track messages between specific users
  },
});

const Message = mongoose.model('Message', messageSchema);

module.exports = Message;
