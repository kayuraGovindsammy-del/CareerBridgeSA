import {
  Navigate,
  Outlet,
} from 'react-router-dom';

import { LoaderCircle } from 'lucide-react';

import { useAuth } from '../../hooks/useAuth';
import { getDashboardPath } from '../../utils/auth';

export default function GuestRoute() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <LoaderCircle
          className="h-8 w-8 animate-spin text-teal-600"
        />
      </div>
    );
  }

  if (user) {
    return (
      <Navigate
        to={getDashboardPath(user.role)}
        replace
      />
    );
  }

  return <Outlet />;
}