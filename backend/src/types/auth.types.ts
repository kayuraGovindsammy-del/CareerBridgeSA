import type {
  Role,
  AccountStatus,
} from '@prisma/client';

export interface AuthUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: Role;
  status: AccountStatus;
  emailVerified: boolean;
  createdAt: Date;
}

export interface RegisterResult {
  user: AuthUser;
  message: string;
}

export interface LoginResult {
  user: AuthUser;
  token: string;
  expiresAt: Date;
}

export interface AuthSession {
  sessionId: string;
  user: AuthUser;
}