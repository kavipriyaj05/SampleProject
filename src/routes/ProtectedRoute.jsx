import { Navigate } from 'react-router-dom';

const ProtectedRoute = ({ children, role }) => {
  const token = localStorage.getItem('lms_token');
  const userRole = localStorage.getItem('lms_role');

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (role && userRole !== role) {
    return <Navigate to={userRole === 'MANAGER' ? '/manager' : '/dashboard'} replace />;
  }

  return children;
};

export default ProtectedRoute;
