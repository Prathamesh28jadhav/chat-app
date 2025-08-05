import React, { useState } from 'react';

const Sidebar = ({ users }) => {
  const [newUserName, setNewUserName] = useState('');
  const [newPhoneNumber, setNewPhoneNumber] = useState('');

  // Check if users is defined
  if (!users) {
    return <div>Loading...</div>; // or some fallback UI
  }

  const handleAddUser = () => {
    if (newUserName.trim() !== '' && newPhoneNumber.trim() !== '') {
      const newUser = {
        id: users.length + 1, // Assuming id is incremental, adjust as needed
        username: newUserName,
        phone: newPhoneNumber,
      };
      console.log('New user:', newUser);
      setNewUserName(''); // Reset after adding
      setNewPhoneNumber(''); // Reset after adding
    }
  };

  return (
    <div style={{ padding: '20px', maxWidth: '300px' }}>
      <h2>Add New User</h2>
      <div style={{ marginBottom: '20px' }}>
        <label style={{ marginBottom: '10px', display: 'block', fontWeight: 'bold' }}>
          Name
        </label>
        <input
          type="text"
          placeholder="Enter name"
          value={newUserName}
          onChange={(e) => setNewUserName(e.target.value)}
          style={{
            padding: '8px',
            width: '100%',
            borderRadius: '5px',
            border: '1px solid #ccc',
            marginBottom: '15px',
          }}
        />
        <label style={{ marginBottom: '10px', display: 'block', fontWeight: 'bold' }}>
          Phone Number
        </label>
        <input
          type="text"
          placeholder="Enter phone number"
          value={newPhoneNumber}
          onChange={(e) => setNewPhoneNumber(e.target.value)}
          style={{
            padding: '8px',
            width: '100%',
            borderRadius: '5px',
            border: '1px solid #ccc',
            marginBottom: '15px',
          }}
        />
        <button
          onClick={handleAddUser}
          style={{
            padding: '10px',
            width: '100%',
            backgroundColor: '#4CAF50',
            color: 'white',
            border: 'none',
            borderRadius: '5px',
            cursor: 'pointer',
            fontWeight: 'bold',
          }}
        >
          Add User
        </button>
      </div>

      <h2>Existing Users</h2>
      {users.length > 0 ? (
        users.map((user) => (
          <div key={user.id} style={{ marginBottom: '10px' }}>
            <p>Name: {user.username}</p>
            <p>Phone: {user.phone}</p>
          </div>
        ))
      ) : (
        <div>No users found.</div>
      )}
    </div>
  );
};

export default Sidebar;
