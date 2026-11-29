import type {
  Request,
  Response,
  NextFunction,
  CookieOptions,
} from 'express';

import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';

import {
  registerSchema,
  loginSchema,
} from '../validators/auth.validator.js';

import {
  registerUser,
  loginUser,
} from '../services/auth.service.js';

import {
  revokeSession,
} from '../services/session.service.js';

const sessionCookieOptions: CookieOptions = {
  httpOnly: true,
  secure: env.NODE_ENV === 'production',
  sameSite: 'lax',
  path: '/',
};

export async function register(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const input = registerSchema.parse(req.body);

    const result = await registerUser(input);

    res.status(201).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

export async function login(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const input = loginSchema.parse(req.body);

    const result = await loginUser(
      input,
      req.get('user-agent'),
    );

    const previousToken =
      req.cookies?.[env.SESSION_COOKIE_NAME];

    if (typeof previousToken === 'string') {
      await revokeSession(previousToken);
    }

    res.cookie(
      env.SESSION_COOKIE_NAME,
      result.token,
      {
        ...sessionCookieOptions,
        expires: result.expiresAt,
      },
    );

    res.setHeader('Cache-Control', 'no-store');

    res.status(200).json({
      success: true,
      data: {
        user: result.user,
        message: 'Login successful',
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function logout(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const token =
      req.cookies?.[env.SESSION_COOKIE_NAME];

    if (typeof token === 'string') {
      await revokeSession(token);
    }

    res.clearCookie(
      env.SESSION_COOKIE_NAME,
      sessionCookieOptions,
    );

    res.setHeader('Cache-Control', 'no-store');

    res.status(200).json({
      success: true,
      data: {
        message: 'Logged out successfully',
      },
    });
  } catch (error) {
    next(error);
  }
}

export function getCurrentUser(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  if (!req.auth) {
    next(
      new ApiError(
        401,
        'Authentication required',
        'AUTHENTICATION_REQUIRED',
      ),
    );

    return;
  }

  res.setHeader('Cache-Control', 'no-store');

  res.status(200).json({
    success: true,
    data: {
      user: req.auth.user,
    },
  });
}