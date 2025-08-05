import React, { useState, useEffect } from 'react';
import EmojiPicker from 'emoji-picker-react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faVideo, faPhone, faSearch } from '@fortawesome/free-solid-svg-icons';
import './ChatPage.css';
import { socket } from '../socket';

const ChatPage = () => {
  const [contacts, setContacts] = useState([]);
  const [selectedContact, setSelectedContact] = useState(null);
  const [newFirstName, setNewFirstName] = useState('');
  const [newPhoneNumber, setNewPhoneNumber] = useState('');
  const [contactMessages, setContactMessages] = useState({});
  const [messageInput, setMessageInput] = useState('');
  const [showMainEmojiPicker, setShowMainEmojiPicker] = useState(false);
  const [username, setUsername] = useState('');

  useEffect(() => {
    const storedUsername = localStorage.getItem('username') || 'User';
    setUsername(storedUsername);

    socket.emit('register-user', storedUsername);

    socket.on('receiveMessage', ({ message, sender }) => {
      setContactMessages((prev) => {
        const updatedMessages = prev[sender]
          ? [...prev[sender], { text: message, timestamp: new Date().toLocaleTimeString(), sender }]
          : [{ text: message, timestamp: new Date().toLocaleTimeString(), sender }];
        return { ...prev, [sender]: updatedMessages };
      });
    });

    return () => {
      socket.off('receiveMessage');
    };
  }, []);

  const handleAddContact = () => {
    if (!newFirstName.trim() || newPhoneNumber.trim().length !== 10) {
      alert('Please provide a valid name and a 10-digit phone number.');
      return;
    }
    const newContact = {
      name: newFirstName,
      phone: newPhoneNumber,
      image: 'https://imgv3.fotor.com/images/blog-richtext-image/10-profile-picture-ideas-to-make-you-stand-out.jpg',
    };
    setContacts([...contacts, newContact]);
    setNewFirstName('');
    setNewPhoneNumber('');
  };

  const handleSelectContact = (contact) => {
    setSelectedContact(contact);
    if (!contactMessages[contact.name]) {
      setContactMessages((prev) => ({ ...prev, [contact.name]: [] }));
    }
    socket.emit('joinRoom', { sender: username, receiver: contact.name });
  };

  const handleSendMessage = () => {
    if (!messageInput || !selectedContact) return;

    const newMessage = {
      text: messageInput,
      timestamp: new Date().toLocaleTimeString(),
      sender: username,
    };

    setContactMessages((prev) => ({
      ...prev,
      [selectedContact.name]: [
        ...(prev[selectedContact.name] || []),
        newMessage,
      ],
    }));

    socket.emit('sendMessage', {
      sender: username,
      receiver: selectedContact.name,
      message: messageInput,
    });

    setMessageInput('');
  };

  const handleEmojiClick = (emojiObject) => {
    setMessageInput((prev) => prev + emojiObject.emoji);
    setShowMainEmojiPicker(false);
  };

  return (
    <div className="chat-container">
      <header className="chat-header">
        <div className="profile-info">
          <img
            src="https://imgv3.fotor.com/images/blog-richtext-image/10-profile-picture-ideas-to-make-you-stand-out.jpg"
            alt="Profile"
            className="profile-image"
          />
          <span className="profile-name">{username}</span>
        </div>
        <h1>Chat Application</h1>
        <div className="header-icons">
          <FontAwesomeIcon icon={faSearch} className="icon" />
          <FontAwesomeIcon icon={faPhone} className="icon" />
          <FontAwesomeIcon icon={faVideo} className="icon" />
        </div>
      </header>

      <div className="chat-content">
        <div className="sidebar">
          <h2>Contacts</h2>
          <div className="add-contact">
            <input
              type="text"
              value={newFirstName}
              onChange={(e) => setNewFirstName(e.target.value)}
              placeholder="First Name"
            />
            <input
              type="text"
              value={newPhoneNumber}
              onChange={(e) => setNewPhoneNumber(e.target.value)}
              placeholder="Phone Number"
            />
            <button onClick={handleAddContact}>Add</button>
          </div>
          <ul>
            {contacts.map((contact, index) => (
              <li key={index} onClick={() => handleSelectContact(contact)}>
                <img
                  src={contact.image}
                  alt="Profile"
                  className="contact-logo"
                />
                <span>{contact.name}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="chat-window">
          {selectedContact ? (
            <>
              <div className="contact-header">
                <img
                  src={selectedContact.image}
                  alt={selectedContact.name}
                  className="contact-profile-image"
                />
                <h3>{selectedContact.name}</h3>
              </div>
              <div className="messages">
                {contactMessages[selectedContact.name]?.map((message, index) => (
                  <div key={index} className={message.sender === username ? 'sent' : 'received'}>
                    {message.text}
                    <span>{message.timestamp}</span>
                  </div>
                ))}
              </div>
              <div className="message-input">
                <input
                  type="text"
                  value={messageInput}
                  onChange={(e) => setMessageInput(e.target.value)}
                  placeholder="Type a message..."
                />
                <button onClick={() => setShowMainEmojiPicker(!showMainEmojiPicker)}>
                  😊
                </button>
                <button onClick={handleSendMessage}>Send</button>
              </div>
              {showMainEmojiPicker && <EmojiPicker onEmojiClick={handleEmojiClick} />}
            </>
          ) : (
            <p>Select a contact to start chatting</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default ChatPage;
