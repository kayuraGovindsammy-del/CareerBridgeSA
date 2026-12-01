import type {
  Request,
  Response,
  NextFunction,
  RequestHandler,
} from 'express';

import type { Role } from '@prisma/client';

import { prisma } from '../config/database.js';
import { ApiError } from '../utils/ApiError.js';

export function requireRole(
  ...allowedRoles: Role[]
): RequestHandler {
  return (
    req: Request,
    _res: Response,
    next: NextFunction,
  ): void => {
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

    if (!allowedRoles.includes(req.auth.user.role)) {
      next(
        new ApiError(
          403,
          'You do not have permission to access this resource',
          'FORBIDDEN',
        ),
      );

      return;
    }

    next();
  };
}

export function requireVerifiedEmail(
  req: Request,
  _res: Response,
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

  if (!req.auth.user.emailVerified) {
    next(
      new ApiError(
        403,
        'Please verify your email address first',
        'EMAIL_NOT_VERIFIED',
      ),
    );

    return;
  }

  next();
}

export async function requireVerifiedProvider(
  req: Request,
  _res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.auth) {
      throw new ApiError(
        401,
        'Authentication required',
        'AUTHENTICATION_REQUIRED',
      );
    }

    if (req.auth.user.role !== 'PROVIDER') {
      throw new ApiError(
        403,
        'Provider access required',
        'FORBIDDEN',
      );
    }

    const profile = await prisma.providerProfile.findUnique({
      where: {
        userId: req.auth.user.id,
      },
      select: {
        verificationStatus: true,
      },
    });

    if (
      !profile ||
      profile.verificationStatus !== 'VERIFIED'
    ) {
      throw new ApiError(
        403,
        'Your organisation must be verified first',
        'PROVIDER_NOT_VERIFIED',
      );
    }

    next();
  } catch (error) {
    next(error);
  }
}