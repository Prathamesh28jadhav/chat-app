const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
const bcrypt = require('bcrypt');
const connectDB = require('./config/db');
const User = require('./models/userModel');
const Message = require('./models/messageModel'); // Message schema for MongoDB

dotenv.config();
connectDB();

const app = express();
app.use(cors());
app.use(express.json());

// Serve static files for uploaded files
const path = require('path');
const multer = require('multer');
const fs = require('fs');

// Upload configuration
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir);
}
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname),
});
const upload = multer({ storage });

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "http://localhost:3000",
    methods: ["GET", "POST"],
  },
});

// Store online users
const onlineUsers = new Map();
let users = {}; // Store users by their usernames

// REST API Endpoints
app.post('/api/auth/register', async (req, res) => {
  const { username, email, password } = req.body;
  try {
    const normalizedEmail = email.toLowerCase();
    const existingUser = await User.findOne({ $or: [{ email: normalizedEmail }, { username }] });

    if (existingUser) {
      const errorMessage =
        existingUser.email === normalizedEmail
          ? 'Email is already registered'
          : 'Username is already taken';
      return res.status(400).json({ error: errorMessage });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = new User({ username, email: normalizedEmail, password: hashedPassword });
    await newUser.save();
    return res.status(201).json({ message: 'User registered successfully' });
  } catch (error) {
    console.error('Registration error:', error);
    return res.status(500).json({ error: 'Registration failed. Please try again.' });
  }
});

// Endpoint for file upload
app.post('/api/upload', upload.single('file'), (req, res) => {
  const file = req.file;
  if (file) {
    res.status(200).json({ url: `http://localhost:4000/uploads/${file.filename}` });
  } else {
    res.status(400).json({ error: 'File upload failed' });
  }
});

// Serve uploaded files statically
app.use('/uploads', express.static(uploadDir));

// Real-time Chat with Socket.IO
io.on('connection', (socket) => {
  console.log('A user connected:', socket.id);

  // Register user in the online users list
  socket.on('register-user', (username) => {
    onlineUsers.set(username, socket.id);
    users[username] = socket.id; // Save user connection
    console.log(`User registered: ${username}`);
  });

  // Handle joining a room
  socket.on('joinRoom', ({ sender, receiver }) => {
    const roomName = [sender, receiver].sort().join('-');
    socket.join(roomName);
    console.log(`${sender} joined room: ${roomName}`);
  });

  // Handle sending a message
  socket.on('sendMessage', async ({ sender, receiver, message }) => {
    const room = [sender, receiver].sort().join('-');
    const newMessage = new Message({
      sender,
      receiver,
      text: message,
      room,
    });

    try {
      await newMessage.save(); // Save message to the database
      io.to(room).emit('receiveMessage', newMessage);
    } catch (err) {
      console.error('Error saving message:', err);
    }
  });

  // File sharing event
  socket.on('sendFile', async ({ sender, receiver, fileUrl, fileName }) => {
    const room = [sender, receiver].sort().join('-');

    const newMessage = new Message({
      sender,
      receiver,
      text: `File: ${fileName}`,
      room,
      fileUrl, // Store file URL
    });

    try {
      await newMessage.save(); // Save file metadata to the database
      io.to(room).emit('receiveFile', {
        sender,
        fileName,
        fileUrl,
      });
    } catch (err) {
      console.error('Error saving file message:', err);
    }
  });

  // Ensure uploaded files are served correctly
  app.get('/uploads/:filename', (req, res) => {
    const filename = req.params.filename;
    const filePath = path.join(uploadDir, filename);
    if (fs.existsSync(filePath)) {
      res.sendFile(filePath);
    } else {
      res.status(404).json({ error: 'File not found' });
    }
  });

  // Handle user disconnection
  socket.on('disconnect', () => {
    onlineUsers.forEach((socketId, username) => {
      if (socketId === socket.id) {
        onlineUsers.delete(username);
        delete users[username];
      }
    });
    console.log('A user disconnected:', socket.id);
  });
});

// Start the server
const PORT = 4000;
server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
