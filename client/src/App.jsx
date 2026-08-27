import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Navbar } from './components/layout/Navbar';

// Page Imports
import LandingPage from './pages/LandingPage';
import About from './pages/About';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';

// Student Pages
import StudentDashboard from './pages/student/Dashboard';
import NewJourney from './pages/student/NewJourney';
import ActiveJourney from './pages/student/ActiveJourney';
import Contacts from './pages/student/Contacts';
import StudentAlerts from './pages/student/Alerts';

// Contact Pages
import ContactDashboard from './pages/contact/Dashboard';
import ContactAlerts from './pages/contact/Alerts';

// Route Guard: Protected Route based on role authorization
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { currentUser, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-950">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(currentUser.role)) {
    // If student attempts to view contact, or vice versa, redirect them to their home base
    const redirectPath = currentUser.role === 'student' ? '/student/dashboard' : '/contact/dashboard';
    return <Navigate to={redirectPath} replace />;
  }

  return children;
};

// Route Guard: Only for unauthenticated users (login/register)
const GuestRoute = ({ children }) => {
  const { currentUser, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-950">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (currentUser) {
    const redirectPath = currentUser.role === 'student' ? '/student/dashboard' : '/contact/dashboard';
    return <Navigate to={redirectPath} replace />;
  }

  return children;
};

function AppContent() {
  return (
    <div className="min-h-screen bg-slate-950 flex flex-col text-slate-100 selection:bg-blue-600/35 selection:text-white">
      <Navbar />
      <main className="flex-grow">
        <Routes>
          {/* Public Pages */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/about" element={<About />} />

          {/* Guest Pages (Redirect if logged in) */}
          <Route path="/login" element={<GuestRoute><Login /></GuestRoute>} />
          <Route path="/register" element={<GuestRoute><Register /></GuestRoute>} />

          {/* Student Protected Pages */}
          <Route path="/student/dashboard" element={
            <ProtectedRoute allowedRoles={['student', 'admin']}><StudentDashboard /></ProtectedRoute>
          } />
          <Route path="/student/journey/new" element={
            <ProtectedRoute allowedRoles={['student', 'admin']}><NewJourney /></ProtectedRoute>
          } />
          <Route path="/student/journey/:id" element={
            <ProtectedRoute allowedRoles={['student', 'admin']}><ActiveJourney /></ProtectedRoute>
          } />
          <Route path="/student/contacts" element={
            <ProtectedRoute allowedRoles={['student', 'admin']}><Contacts /></ProtectedRoute>
          } />
          <Route path="/student/alerts" element={
            <ProtectedRoute allowedRoles={['student', 'admin']}><StudentAlerts /></ProtectedRoute>
          } />

          {/* Trusted Contact Protected Pages */}
          <Route path="/contact/dashboard" element={
            <ProtectedRoute allowedRoles={['trusted_contact', 'admin']}><ContactDashboard /></ProtectedRoute>
          } />
          <Route path="/contact/alerts" element={
            <ProtectedRoute allowedRoles={['trusted_contact', 'admin']}><ContactAlerts /></ProtectedRoute>
          } />

          {/* Catch-all Redirect */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <Router>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </Router>
  );
}
