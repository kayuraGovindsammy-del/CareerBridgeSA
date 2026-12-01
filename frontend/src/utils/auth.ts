import type { UserRole } from '../types/auth';

export function getDashboardPath(
  role: UserRole,
): string {
  switch (role) {
    case 'APPLICANT':
      return '/dashboard/applicant';

    case 'PROVIDER':
      return '/dashboard/provider';

    case 'ADMIN':
      return '/dashboard/admin';
  }
}