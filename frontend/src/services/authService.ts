import { api } from './api';

import type {
  LoginCredentials,
  RegisterCredentials,
  AuthResponse,
  CurrentUserResponse,
  LogoutResponse,
} from '../types/auth';

export const authService = {
  async register(
    credentials: RegisterCredentials,
  ): Promise<AuthResponse> {
    return api.post<AuthResponse>(
      '/auth/register',
      credentials,
    );
  },

  async login(
    credentials: LoginCredentials,
  ): Promise<AuthResponse> {
    return api.post<AuthResponse>(
      '/auth/login',
      credentials,
    );
  },

  async logout(): Promise<LogoutResponse> {
    return api.post<LogoutResponse>(
      '/auth/logout',
      {},
    );
  },

  async getCurrentUser(): Promise<CurrentUserResponse> {
    return api.get<CurrentUserResponse>(
      '/auth/me',
    );
  },
};