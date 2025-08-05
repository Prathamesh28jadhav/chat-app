import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import RegisterPage from './pages/RegisterPage';
import CreateAccountPage from './pages/CreateAccountPage';
import ChatPage from './pages/ChatPage'; // Import Chat page if needed
import './App.css'; // Import your main App CSS file

function App() {
  return (
    <Router>
      <div className="app-container">
        <Routes>
          {/* Render both Register and Create Account pages on the root path */}
          <Route path="/" element={
            <div className="dual-container">
              <div className="left-pane">
                <RegisterPage />
              </div>
              <div className="right-pane">
                <CreateAccountPage />
              </div>
            </div>
          } />
          {/* Optional route for Chat page */}
          <Route path="/chat" element={<ChatPage />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
