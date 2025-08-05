import { io } from 'socket.io-client';

// Backend URL (update if using a different host or port)
const SOCKET_URL = 'http://localhost:4000';

// Initialize the socket connection
export const socket = io(SOCKET_URL, {
  autoConnect: true, // Automatically connect upon import
  transports: ['websocket'], // Use WebSocket protocol
});
