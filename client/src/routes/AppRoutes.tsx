import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import LandingView from '../pages/Landing/LandingView';
import Dashboard from '../pages/Dashboard/Dashboard';
import InterviewRoom from '../pages/Interview/InterviewRoom';
import ELearningView from '../pages/ELearning/ELearningView';
import SettingsView from '../pages/Settings/SettingsView';
import HistoryView from '../pages/History/HistoryView';
import FullPageLoader from '../components/ui/FullPageLoader';

function ProtectedRoute({ children }: { children: JSX.Element }) {
  const { user, initializing } = useAuth();

  if (initializing) {
    return <FullPageLoader label="Verifying session" />;
  }

  return user ? children : <Navigate to="/" replace />;
}

export default function AppRoutes() {
  const { user, initializing } = useAuth();

  if (initializing) {
    return <FullPageLoader label="Loading PrepMind AI" />;
  }

  return (
    <Routes>
      {/* If logged in, visiting "/" sends them directly to dashboard */}
      <Route path="/" element={user ? <Navigate to="/dashboard" replace /> : <LandingView />} />

      {/* Protected application views */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/interview"
        element={
          <ProtectedRoute>
            <InterviewRoom />
          </ProtectedRoute>
        }
      />
      <Route
        path="/e-learning"
        element={
          <ProtectedRoute>
            <ELearningView />
          </ProtectedRoute>
        }
      />
      <Route
        path="/settings"
        element={
          <ProtectedRoute>
            <SettingsView />
          </ProtectedRoute>
        }
      />
      <Route
        path="/history"
        element={
          <ProtectedRoute>
            <HistoryView />
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
