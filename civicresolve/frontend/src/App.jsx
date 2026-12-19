import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import ProtectedRoute from './components/ProtectedRoute';

import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import AdminLoginPage from './pages/auth/AdminLoginPage';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage';

import CitizenDashboard from './pages/citizen/CitizenDashboard';
import SubmitGrievancePage from './pages/citizen/SubmitGrievancePage';
import MyGrievancesPage from './pages/citizen/MyGrievancesPage';
import TrackGrievancePage from './pages/citizen/TrackGrievancePage';

import AdminDashboard from './pages/admin/AdminDashboard';
import AdminGrievancesPage from './pages/admin/AdminGrievancesPage';
import DepartmentsPage from './pages/admin/DepartmentsPage';

function HomeRedirect() {
  const { isAuthenticated, isAdmin, loading } = useAuth();
  if (loading) return null;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <Navigate to={isAdmin ? '/admin/dashboard' : '/dashboard'} replace />;
}

export default function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<HomeRedirect />} />

            {/* Auth Routes */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/admin/login" element={<AdminLoginPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />

            {/* Citizen Routes */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute requiredRole="CITIZEN">
                  <CitizenDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/submit-grievance"
              element={
                <ProtectedRoute requiredRole="CITIZEN">
                  <SubmitGrievancePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/my-grievances"
              element={
                <ProtectedRoute requiredRole="CITIZEN">
                  <MyGrievancesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/track-grievance"
              element={
                <ProtectedRoute requiredRole="CITIZEN">
                  <TrackGrievancePage />
                </ProtectedRoute>
              }
            />

            {/* Admin Routes */}
            <Route
              path="/admin/dashboard"
              element={
                <ProtectedRoute requiredRole="ADMIN">
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/grievances"
              element={
                <ProtectedRoute requiredRole="ADMIN">
                  <AdminGrievancesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/departments"
              element={
                <ProtectedRoute requiredRole="ADMIN">
                  <DepartmentsPage />
                </ProtectedRoute>
              }
            />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </LanguageProvider>
  );
}
