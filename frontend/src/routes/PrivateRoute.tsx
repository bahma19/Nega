import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

const PrivateRoute: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) return null; // or a spinner component
  if (!user) return <Navigate to="/login" replace />;

  return children ?? <Outlet />;
};

export default PrivateRoute;