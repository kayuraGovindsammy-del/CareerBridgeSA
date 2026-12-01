export type UserRole =
  | 'APPLICANT'
  | 'PROVIDER'
  | 'ADMIN';

export type AccountStatus =
  | 'ACTIVE'
  | 'SUSPENDED'
  | 'DEACTIVATED';

export interface AuthUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  status: AccountStatus;
  emailVerified: boolean;
  createdAt: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterCredentials {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  confirmPassword: string;
  role: 'APPLICANT' | 'PROVIDER';
  organisationName?: string;
}

export interface AuthResponse {
  user: AuthUser;
  message: string;
}

export interface CurrentUserResponse {
  user: AuthUser;
}

export interface LogoutResponse {
  message: string;
}