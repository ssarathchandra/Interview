import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import LandingView from '../pages/Landing/LandingView';
import Dashboard from '../pages/Dashboard/Dashboard';
import InterviewRoom from '../pages/Interview/InterviewRoom';
import ELearningView from '../pages/ELearning/ELearningView';
import SettingsView from '../pages/Settings/SettingsView';
import HistoryView from '../pages/History/HistoryView';

function ProtectedRoute({ children }: { children: JSX.Element }) {
  const { user, initializing } = useAuth();

  if (initializing) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center text-slate-700 font-sans">
        <div className="flex items-center gap-3.5 px-6 py-4 rounded-2xl bg-white border border-slate-200 shadow-lg shadow-slate-200/50">
          <div className="w-5 h-5 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
          <span className="text-sm font-medium text-slate-700">Verifying session...</span>
        </div>
      </div>
    );
  }

  return user ? children : <Navigate to="/" replace />;
}

export default function AppRoutes() {
  const { user, initializing } = useAuth();

  if (initializing) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center text-slate-700 font-sans">
        <div className="flex items-center gap-3.5 px-6 py-4 rounded-2xl bg-white border border-slate-200 shadow-lg shadow-slate-200/50">
          <div className="w-5 h-5 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
          <span className="text-sm font-medium text-slate-700">Loading SkillForge AI...</span>
        </div>
      </div>
    );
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

