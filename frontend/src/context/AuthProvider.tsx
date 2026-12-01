import {
  useState,
  useEffect,
  useCallback,
  useMemo,
  useRef,
} from 'react';

import type { ReactNode } from 'react';

import { AuthContext } from './AuthContext';
import { authService } from '../services/authService';
import { ApiClientError } from '../services/api';

import type {
  AuthUser,
  LoginCredentials,
  RegisterCredentials,
} from '../types/auth';

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({
  children,
}: AuthProviderProps) {
  const [user, setUser] =
    useState<AuthUser | null>(null);

  const [isLoading, setIsLoading] =
    useState(true);

  const [authError, setAuthError] =
    useState<string | null>(null);

  const requestVersion = useRef(0);

  const refreshUser = useCallback(async () => {
    const version = ++requestVersion.current;

    setIsLoading(true);
    setAuthError(null);

    try {
      const response =
        await authService.getCurrentUser();

      if (version === requestVersion.current) {
        setUser(response.user);
      }
    } catch (error) {
      if (version !== requestVersion.current) {
        return;
      }

      setUser(null);

      if (
        error instanceof ApiClientError &&
        error.status === 401
      ) {
        return;
      }

      setAuthError(
        'Unable to connect to the authentication server.',
      );
    } finally {
      if (version === requestVersion.current) {
        setIsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    void refreshUser();

    return () => {
      requestVersion.current++;
    };
  }, [refreshUser]);

  const login = useCallback(
    async (
      credentials: LoginCredentials,
    ): Promise<AuthUser> => {
      requestVersion.current++;

      setIsLoading(true);
      setAuthError(null);

      try {
        const response =
          await authService.login(credentials);

        setUser(response.user);

        return response.user;
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  const register = useCallback(
    async (
      credentials: RegisterCredentials,
    ): Promise<AuthUser> => {
      const response =
        await authService.register(credentials);

      return response.user;
    },
    [],
  );

  const logout = useCallback(async () => {
    requestVersion.current++;

    setIsLoading(true);
    setAuthError(null);

    try {
      await authService.logout();

      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: user !== null,
      isLoading,
      authError,
      login,
      register,
      logout,
      refreshUser,
    }),
    [
      user,
      isLoading,
      authError,
      login,
      register,
      logout,
      refreshUser,
    ],
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}