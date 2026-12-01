import { createContext } from 'react';

import type {
  AuthUser,
  LoginCredentials,
  RegisterCredentials,
} from '../types/auth';

export interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  authError: string | null;

  login: (
    credentials: LoginCredentials,
  ) => Promise<AuthUser>;

  register: (
    credentials: RegisterCredentials,
  ) => Promise<AuthUser>;

  logout: () => Promise<void>;

  refreshUser: () => Promise<void>;
}

export const AuthContext =
  createContext<AuthContextValue | undefined>(
    undefined,
  );