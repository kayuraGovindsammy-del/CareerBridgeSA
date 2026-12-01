import type {
  Request,
  Response,
  NextFunction,
} from 'express';

import { prisma } from '../config/database.js';
import { ApiError } from '../utils/ApiError.js';

export async function getApplicantDashboard(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const user = req.auth!.user;

    const profile = await prisma.applicantProfile.findUnique({
      where: {
        userId: user.id,
      },
    });

    if (!profile) {
      throw new ApiError(
        404,
        'Applicant profile not found',
        'PROFILE_NOT_FOUND',
      );
    }

    res.setHeader('Cache-Control', 'no-store');

    res.status(200).json({
      success: true,
      data: {
        user,
        profile,

        stats: {
          totalApplications: 0,
          pendingApplications: 0,
          shortlistedApplications: 0,
          savedOpportunities: 0,
        },
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function getProviderDashboard(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const user = req.auth!.user;

    const profile = await prisma.providerProfile.findUnique({
      where: {
        userId: user.id,
      },
    });

    if (!profile) {
      throw new ApiError(
        404,
        'Provider profile not found',
        'PROFILE_NOT_FOUND',
      );
    }

    res.setHeader('Cache-Control', 'no-store');

    res.status(200).json({
      success: true,
      data: {
        user,
        profile,

        stats: {
          totalOpportunities: 0,
          activeOpportunities: 0,
          totalApplications: 0,
          shortlistedApplicants: 0,
        },
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function getAdminDashboard(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const user = req.auth!.user;

    const [
      totalUsers,
      totalApplicants,
      totalProviders,
      pendingProviders,
      verifiedProviders,
      suspendedUsers,
      activeSessions,
    ] = await Promise.all([
      prisma.user.count(),

      prisma.user.count({
        where: {
          role: 'APPLICANT',
        },
      }),

      prisma.user.count({
        where: {
          role: 'PROVIDER',
        },
      }),

      prisma.providerProfile.count({
        where: {
          verificationStatus: 'PENDING',
        },
      }),

      prisma.providerProfile.count({
        where: {
          verificationStatus: 'VERIFIED',
        },
      }),

      prisma.user.count({
        where: {
          status: 'SUSPENDED',
        },
      }),

      prisma.session.count({
        where: {
          expiresAt: {
            gt: new Date(),
          },
          user: {
            status: 'ACTIVE',
          },
        },
      }),
    ]);

    res.setHeader('Cache-Control', 'no-store');

    res.status(200).json({
      success: true,
      data: {
        user,

        stats: {
          totalUsers,
          totalApplicants,
          totalProviders,
          pendingProviders,
          verifiedProviders,
          suspendedUsers,
          activeSessions,
        },
      },
    });
  } catch (error) {
    next(error);
  }
}