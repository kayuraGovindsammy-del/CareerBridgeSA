import { Navigate } from 'react-router-dom';

import { useAuth } from '../../hooks/useAuth';
import { getDashboardPath } from '../../utils/auth';

export default function DashboardRedirect() {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <Navigate
      to={getDashboardPath(user.role)}
      replace
    />
  );
}