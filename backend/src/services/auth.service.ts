import { Prisma } from '@prisma/client';

import { prisma } from '../config/database.js';
import { ApiError } from '../utils/ApiError.js';
import { hashPassword } from '../utils/password.js';

import type { RegisterInput } from '../validators/auth.validator.js';
import type { RegisterResult } from '../types/auth.types.js';

export async function registerUser(
  input: RegisterInput,
): Promise<RegisterResult> {
  const {
    firstName,
    lastName,
    email,
    password,
    role,
    organisationName,
  } = input;

  // Check whether the email is already registered.
  const existingUser = await prisma.user.findUnique({
    where: {
      email,
    },
    select: {
      id: true,
    },
  });

  if (existingUser) {
    throw new ApiError(
      409,
      'An account with this email already exists',
      'EMAIL_ALREADY_EXISTS',
    );
  }

  // Hash the password before storing it.
  const passwordHash = await hashPassword(password);

  try {
    // Create the account and its associated profile.
    const user = await prisma.user.create({
      data: {
        firstName,
        lastName,
        email,
        passwordHash,
        role,

        ...(role === 'APPLICANT'
          ? {
              applicantProfile: {
                create: {},
              },
            }
          : {
              providerProfile: {
                create: {
                  organisationName: organisationName!,
                },
              },
            }),
      },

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
    });

    return {
      user,
      message: 'Account created successfully',
    };
  } catch (error) {
    // Handle duplicate emails from concurrent requests.
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2002'
    ) {
      throw new ApiError(
        409,
        'An account with this email already exists',
        'EMAIL_ALREADY_EXISTS',
      );
    }

    throw error;
  }
}