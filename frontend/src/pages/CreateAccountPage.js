import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './CreateAccountPage.css';
import axios from 'axios';

function CreateAccountPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const navigate = useNavigate();

  const handleCreateAccount = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post('http://localhost:4000/api/auth/create-account', {
        name: username,
        password,
      });

      setSuccessMessage(response.data.message);
      setErrorMessage('');
      localStorage.setItem('username', username); // Store the username in localStorage

      setTimeout(() => {
        navigate('/chat'); // Redirect to the chat page
      }, 2000);
    } catch (error) {
      setErrorMessage(error.response?.data?.message || 'Error occurred. Please try again.');
      setSuccessMessage('');
    }
  };

  return (
    <div className="create-account-container">
      <h2 className="create-account-title">Create Your Account</h2>
      <form className="create-account-form" onSubmit={handleCreateAccount}>
        <input
          type="text"
          placeholder="Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          required
          className="create-account-input"
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          className="create-account-input"
        />
        <button type="submit" className="create-account-button">Create Account</button>
      </form>
      {successMessage && <p className="success-message">{successMessage}</p>}
      {errorMessage && <p className="error-message">{errorMessage}</p>}
    </div>
  );
}

export default CreateAccountPage;
