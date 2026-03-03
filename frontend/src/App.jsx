import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import SubmitPrompt from './pages/SubmitPrompt';
import PromptDetails from './pages/PromptDetails';
import Leaderboard from './pages/Leaderboard';
import AdminDashboard from './pages/AdminDashboard';
import useAuthStore from './store/useAuthStore';

const ProtectedRoute = ({ children, adminOnly = false }) => {
  const { user, token } = useAuthStore();
  if (!token) return <Navigate to="/login" />;
  if (adminOnly && user.role !== 'ADMIN') return <Navigate to="/" />;
  return children;
};

function App() {
  return (
    <Router>
      <div className="min-h-screen">
        <Navbar />
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/challenge/:id" element={<ProtectedRoute><SubmitPrompt /></ProtectedRoute>} />
          <Route path="/prompt/:id" element={<ProtectedRoute><PromptDetails /></ProtectedRoute>} />
          <Route path="/status/:id" element={<ProtectedRoute><PromptDetails /></ProtectedRoute>} />
          <Route path="/leaderboard" element={<ProtectedRoute><Leaderboard /></ProtectedRoute>} />

          <Route path="/admin" element={<ProtectedRoute adminOnly><AdminDashboard /></ProtectedRoute>} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
