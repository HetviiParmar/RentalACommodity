import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const PrivateRoute = ({ children, sellerOnly = false }) => {
  const { isAuthenticated, isSeller, loading } = useAuth();

  if (loading) {
    return (
      <div className="container" style={{ marginTop: '100px', textAlign: 'center' }}>
        <div className="spinner"></div>
        <p>Loading...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }

  if (sellerOnly && !isSeller) {
    return <Navigate to="/dashboard" />;
  }

  return children;
};

export default PrivateRoute;
