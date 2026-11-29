import type {
  Request,
  Response,
  NextFunction,
} from 'express';

import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';
import { validateSession } from '../services/session.service.js';

import type { AuthSession } from '../types/auth.types.js';

declare global {
  namespace Express {
    interface Request {
      auth?: AuthSession;
    }
  }
}

export async function requireAuth(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const token = req.cookies?.[env.SESSION_COOKIE_NAME];

    if (typeof token !== 'string' || !token) {
      throw new ApiError(
        401,
        'Authentication required',
        'AUTHENTICATION_REQUIRED',
      );
    }

    const session = await validateSession(token);

    if (!session) {
      res.clearCookie(env.SESSION_COOKIE_NAME, {
        httpOnly: true,
        secure: env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
      });

      throw new ApiError(
        401,
        'Your session is invalid or has expired',
        'INVALID_SESSION',
      );
    }

    req.auth = session;

    next();
  } catch (error) {
    next(error);
  }
}