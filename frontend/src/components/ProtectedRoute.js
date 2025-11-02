import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children, allowedRoles = null }) => {
  const { isAuthenticated, loading, user } = useAuth();

  console.log('ProtectedRoute - loading:', loading, 'isAuthenticated:', isAuthenticated, 'user:', user);

  if (loading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh' 
      }}>
        <div>Loading...</div>
      </div>
    );
  }

  if (!isAuthenticated) {
    console.log('User not authenticated, redirecting to login');
    return <Navigate to="/login" />;
  }

  // Check if user role is allowed
  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    console.log('User role not allowed, redirecting');
    // Redirect to appropriate dashboard based on role
    if (user?.role === 'seller') {
      return <Navigate to="/seller/dashboard" />;
    } else if (user?.role === 'buyer') {
      return <Navigate to="/dashboard" />;
    }
    return <Navigate to="/login" />;
  }

  console.log('User authenticated and authorized, showing protected content');
  return children;
};

export default ProtectedRoute;