import { Outlet, Navigate } from 'react-router-dom';
import { getAuthCookie } from '../../helpers/cookies';

export default function AuthGuard() {
  const token = getAuthCookie();

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}