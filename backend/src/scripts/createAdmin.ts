import 'dotenv/config';

import { prisma } from '../config/database.js';
import { env } from '../config/env.js';
import { hashPassword } from '../utils/password.js';

async function createAdmin(): Promise<void> {
  if (env.NODE_ENV !== 'development') {
    throw new Error(
      'This script is restricted to development.',
    );
  }

  const email = process.env.ADMIN_EMAIL
    ?.trim()
    .toLowerCase();

  const password = process.env.ADMIN_PASSWORD;

  const firstName =
    process.env.ADMIN_FIRST_NAME || 'CareerBridge';

  const lastName =
    process.env.ADMIN_LAST_NAME || 'Admin';

  if (!email || !password) {
    throw new Error(
      'ADMIN_EMAIL and ADMIN_PASSWORD are required.',
    );
  }

  if (password.length < 12 || password.length > 128) {
    throw new Error(
      'Admin password must contain 12–128 characters.',
    );
  }

  const existingUser = await prisma.user.findUnique({
    where: {
      email,
    },
  });

  if (existingUser) {
    console.log(
      'An account with this email already exists.',
    );

    return;
  }

  const passwordHash = await hashPassword(password);

  const admin = await prisma.user.create({
    data: {
      email,
      passwordHash,
      firstName,
      lastName,
      role: 'ADMIN',
      status: 'ACTIVE',
      emailVerified: true,
    },

    select: {
      id: true,
      email: true,
      role: true,
    },
  });

  console.log('Administrator created successfully.');
  console.log(admin);
}

createAdmin()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });