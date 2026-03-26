import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';
import LoginPage from '../pages/auth/LoginPage';
import RegisterPage from '../pages/auth/RegisterPage';
import Dashboard from '../pages/employee/Dashboard';
import ApplyLeave from '../pages/employee/ApplyLeave';
import LeaveHistory from '../pages/employee/LeaveHistory';
import LeaveBalance from '../pages/employee/LeaveBalance';
import CalendarView from '../pages/employee/CalendarView';
import ManagerDashboard from '../pages/manager/ManagerDashboard';
import PendingApprovals from '../pages/manager/PendingApprovals';
import TeamLeaves from '../pages/manager/TeamLeaves';
import TeamCalendar from '../pages/manager/TeamCalendar';

const AppRoutes = () => {
  return (
    <Routes>
      {/* Public */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Employee */}
      <Route path="/dashboard" element={<ProtectedRoute role="EMPLOYEE"><Dashboard /></ProtectedRoute>} />
      <Route path="/apply" element={<ProtectedRoute role="EMPLOYEE"><ApplyLeave /></ProtectedRoute>} />
      <Route path="/history" element={<ProtectedRoute role="EMPLOYEE"><LeaveHistory /></ProtectedRoute>} />
      <Route path="/balance" element={<ProtectedRoute role="EMPLOYEE"><LeaveBalance /></ProtectedRoute>} />
      <Route path="/calendar" element={<ProtectedRoute role="EMPLOYEE"><CalendarView /></ProtectedRoute>} />

      {/* Manager */}
      <Route path="/manager" element={<ProtectedRoute role="MANAGER"><ManagerDashboard /></ProtectedRoute>} />
      <Route path="/manager/approvals" element={<ProtectedRoute role="MANAGER"><PendingApprovals /></ProtectedRoute>} />
      <Route path="/manager/team" element={<ProtectedRoute role="MANAGER"><TeamLeaves /></ProtectedRoute>} />
      <Route path="/manager/calendar" element={<ProtectedRoute role="MANAGER"><TeamCalendar /></ProtectedRoute>} />

      {/* Default */}
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
};

export default AppRoutes;
