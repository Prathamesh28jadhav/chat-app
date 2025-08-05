import React from 'react';

const Message = ({ message }) => {
  return (
    <div className="message">
      <span className="message-sender">{message.sender}: </span>
      <span className="message-content">{message.content}</span>
      <span className="message-timestamp">{new Date(message.timestamp).toLocaleTimeString()}</span>
    </div>
  );
};

export default Message;
