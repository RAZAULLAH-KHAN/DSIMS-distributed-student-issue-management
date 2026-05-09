import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Login from './pages/Login';
import Register from './pages/Register';
import Layout from './components/Layout';
import DashboardWrapper from './pages/DashboardWrapper';
import CreateIssue from './pages/CreateIssue';
import ReportsDashboard from './pages/ReportsDashboard';
import Profile from './pages/Profile';
import Settings from './pages/Settings';
import './index.css';

function App() {
  useEffect(() => {
    // Apply saved theme
    if (localStorage.getItem('theme') === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
    }
    
    // Apply saved language
    const lang = localStorage.getItem('language');
    if (lang === 'urdu') {
      document.documentElement.setAttribute('dir', 'rtl');
      document.documentElement.setAttribute('lang', 'ur');
      document.body.style.fontFamily = "'Jameel Noori Nastaleeq', 'Noto Nastaliq Urdu', sans-serif";
    }
  }, []);

  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          
          <Route path="/" element={<Layout />}>
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<DashboardWrapper />} />
            <Route path="create-issue" element={<CreateIssue />} />
            <Route path="reports" element={<ReportsDashboard />} />
            <Route path="profile" element={<Profile />} />
            <Route path="settings" element={<Settings />} />
          </Route>
          
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
