import React, { useState, useEffect } from 'react';
import Sidebar from './Sidebar';
import EmojiPicker from 'emoji-picker-react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faVideo, faPhone, faSearch } from '@fortawesome/free-solid-svg-icons';
import io from 'socket.io-client';
import './ChatWindow.css';

const socket = io('http://localhost:4000'); // Replace with your backend URL

const ChatWindow = ({ chatTitle, profileImageUrl }) => {
  const [messages, setMessages] = useState([]);
  const [messageInput, setMessageInput] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [users, setUsers] = useState(['User1', 'User2']); // Replace with actual user data

  useEffect(() => {
    // Fetch existing messages from the backend
    const fetchMessages = async () => {
      const response = await fetch('/api/messages');
      const data = await response.json();
      setMessages(data);
    };

    fetchMessages();

    // Listen for incoming messages from the socket
    socket.on('receiveMessage', (message) => {
      setMessages((prevMessages) => [...prevMessages, message]);
    });

    return () => {
      socket.off('receiveMessage'); // Clean up listener on unmount
    };
  }, []);

  const onSendMessage = (content) => {
    const message = { sender: 'CurrentUser', content, timestamp: new Date().toLocaleTimeString() };
    setMessages([...messages, message]);
    socket.emit('sendMessage', message);
    setMessageInput(''); // Clear input after sending
    setShowEmojiPicker(false); // Hide emoji picker after sending
  };

  const onEmojiClick = (emojiObject) => {
    setMessageInput((prevInput) => prevInput + emojiObject.emoji); // Append emoji to message input
  };

  return (
    <div className="chat-window">
      <Sidebar users={users} />
      <div className="main-chat">
        <div className="profile-info">
          <img src={profileImageUrl} alt="Profile" className="profile-image" />
          <span className="profile-name">{chatTitle}</span>
          
          <div className="header-icons">
            <FontAwesomeIcon icon={faSearch} className="icon" />
            <FontAwesomeIcon icon={faPhone} className="icon" />
            <FontAwesomeIcon icon={faVideo} className="icon" />
          </div>
        </div>

        <div className="messages">
          {messages.map((message, index) => (
            <div key={index} className={message.sender === 'CurrentUser' ? 'sent' : 'received'}>
              {message.content} <span className="timestamp">{message.timestamp}</span>
            </div>
          ))}
        </div>

        <div className="message-input">
          <input
            type="text"
            value={messageInput}
            onChange={(e) => setMessageInput(e.target.value)}
            placeholder="Type a message..."
            onKeyDown={(e) => {
              if (e.key === 'Enter') onSendMessage(messageInput);
            }}
          />
          <button onClick={() => setShowEmojiPicker(!showEmojiPicker)}>😊</button>
          <button onClick={() => onSendMessage(messageInput)}>Send</button>
        </div>
        
        {showEmojiPicker && (
          <EmojiPicker onEmojiClick={onEmojiClick} />
        )}
      </div>
    </div>
  );
};

export default ChatWindow;
