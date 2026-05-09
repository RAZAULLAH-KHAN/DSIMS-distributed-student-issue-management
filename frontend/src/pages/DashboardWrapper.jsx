import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import StudentDashboard from './StudentDashboard';
import AdminDashboard from './AdminDashboard';
import ReportsDashboard from './ReportsDashboard';

const DashboardWrapper = () => {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  switch (user.role) {
    case 'student':
      return <StudentDashboard />;
    case 'department_admin':
      return <AdminDashboard />;
    case 'management':
    case 'super_admin':
      return <ReportsDashboard />;
    default:
      return <div>Unknown role. Please contact support.</div>;
  }
};

export default DashboardWrapper;
