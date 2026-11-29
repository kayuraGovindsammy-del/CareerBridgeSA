import { randomBytes, createHash } from 'node:crypto';

import { prisma } from '../config/database.js';
import { env } from '../config/env.js';

import type { AuthSession } from '../types/auth.types.js';

function hashToken(token: string): string {
  return createHash('sha256')
    .update(token)
    .digest('hex');
}

export async function createSession(
  userId: string,
  userAgent?: string,
) {
  const token = randomBytes(32).toString('hex');

  const tokenHash = hashToken(token);

  const expiresAt = new Date(
    Date.now() +
      env.SESSION_DURATION_DAYS *
        24 *
        60 *
        60 *
        1000,
  );

  await prisma.session.create({
    data: {
      userId,
      tokenHash,
      expiresAt,
      userAgent: userAgent?.slice(0, 500),
    },
  });

  return {
    token,
    expiresAt,
  };
}

export async function validateSession(
  token: string,
): Promise<AuthSession | null> {
  if (!/^[a-f0-9]{64}$/.test(token)) {
    return null;
  }

  const tokenHash = hashToken(token);

  const session = await prisma.session.findUnique({
    where: {
      tokenHash,
    },

    include: {
      user: {
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          role: true,
          status: true,
          emailVerified: true,
          createdAt: true,
        },
      },
    },
  });

  if (!session) {
    return null;
  }

  if (
    session.expiresAt.getTime() <= Date.now() ||
    session.user.status !== 'ACTIVE'
  ) {
    await prisma.session.deleteMany({
      where: {
        id: session.id,
      },
    });

    return null;
  }

  return {
    sessionId: session.id,
    user: session.user,
  };
}

export async function revokeSession(
  token: string,
): Promise<void> {
  await prisma.session.deleteMany({
    where: {
      tokenHash: hashToken(token),
    },
  });
}

export async function revokeAllUserSessions(
  userId: string,
): Promise<void> {
  await prisma.session.deleteMany({
    where: {
      userId,
    },
  });
}

export async function deleteExpiredSessions(): Promise<number> {
  const result = await prisma.session.deleteMany({
    where: {
      expiresAt: {
        lte: new Date(),
      },
    },
  });

  return result.count;
}