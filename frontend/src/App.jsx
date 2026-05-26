import React, { useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, AuthContext } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import AppNavbar from './components/Navbar';
import NotificationCenter from './components/NotificationCenter';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';

// Protected Route Guard
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useContext(AuthContext);

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '80vh' }}>
        <div className="spinner-border text-danger" role="status">
          <span className="visually-hidden">Loading Profile...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

const AppContent = () => {
  return (
    <Router>
      <div className="d-flex flex-column min-vh-100">
        
        {/* --- BACKGROUND LAYER W/ HIGH DENSITY PURE RED CELLS --- */}
        <div className="blood-cells-container">
          <div className="rbc rbc-1"></div>
          <div className="rbc rbc-2"></div>
          <div className="rbc rbc-3"></div>
          <div className="rbc rbc-4"></div>
          <div className="rbc rbc-5"></div>
          <div className="rbc rbc-6"></div>
          <div className="rbc rbc-7"></div>
          <div className="rbc rbc-8"></div>
          <div className="rbc rbc-9"></div>
          <div className="rbc rbc-10"></div>
        </div>

        <AppNavbar />
        
        {/* Floating alerts overlay */}
        <NotificationCenter />
        
        <main className="flex-grow-1">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              }
            />
            {/* Fallback to home */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
        
        <footer className="text-center py-4 border-top border-secondary border-opacity-10 mt-auto text-muted-custom" style={{ fontSize: '0.8rem' }}>
          &copy; {new Date().getFullYear()} Our platform seamlessly connects medical centers and patients with nearby, matching donors, ensuring critical aid arrives when every second counts.
        </footer>
      </div>
    </Router>
  );
};

function App() {
  return (
    <AuthProvider>
      <SocketProvider>
        <AppContent />
      </SocketProvider>
    </AuthProvider>
  );
}

export default App;