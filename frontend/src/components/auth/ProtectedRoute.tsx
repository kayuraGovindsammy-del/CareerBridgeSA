import {
  Navigate,
  Outlet,
  useLocation,
} from 'react-router-dom';

import { LoaderCircle } from 'lucide-react';

import { useAuth } from '../../hooks/useAuth';
import { getDashboardPath } from '../../utils/auth';

import type { UserRole } from '../../types/auth';

interface ProtectedRouteProps {
  allowedRoles?: UserRole[];
}

export default function ProtectedRoute({
  allowedRoles,
}: ProtectedRouteProps) {
  const {
    user,
    isLoading,
    authError,
    refreshUser,
  } = useAuth();

  const location = useLocation();

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <LoaderCircle
            className="h-8 w-8 animate-spin text-teal-600"
          />

          <p className="text-sm text-slate-500">
            Checking your session...
          </p>
        </div>
      </div>
    );
  }

  if (authError) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-6">
        <h2 className="text-xl font-semibold text-slate-900">
          Connection unavailable
        </h2>

        <p className="text-center text-slate-500">
          {authError}
        </p>

        <button
          onClick={() => void refreshUser()}
          className="rounded-lg bg-teal-600 px-5 py-2.5 font-medium text-white hover:bg-teal-700"
        >
          Try again
        </button>
      </div>
    );
  }

  if (!user) {
    return (
      <Navigate
        to="/login"
        state={{ from: location }}
        replace
      />
    );
  }

  if (
    allowedRoles &&
    !allowedRoles.includes(user.role)
  ) {
    return (
      <Navigate
        to={getDashboardPath(user.role)}
        replace
      />
    );
  }

  return <Outlet />;
}