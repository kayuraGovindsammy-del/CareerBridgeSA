import { z } from 'zod';

export const registerSchema = z
  .object({
    firstName: z
      .string()
      .trim()
      .min(2, 'First name must contain at least 2 characters')
      .max(50),

    lastName: z
      .string()
      .trim()
      .min(2, 'Last name must contain at least 2 characters')
      .max(50),

    email: z
      .string()
      .trim()
      .email('Please enter a valid email address')
      .max(254)
      .transform((email) => email.toLowerCase()),

    password: z
      .string()
      .min(12, 'Password must contain at least 12 characters')
      .max(128, 'Password is too long'),

    confirmPassword: z.string().max(128),

    role: z.enum(['APPLICANT', 'PROVIDER']),

    organisationName: z
      .string()
      .trim()
      .min(2)
      .max(150)
      .optional(),
  })
  .strict()
  .superRefine((data, ctx) => {
    if (data.password !== data.confirmPassword) {
      ctx.addIssue({
        code: 'custom',
        path: ['confirmPassword'],
        message: 'Passwords do not match',
      });
    }

    if (
      data.role === 'PROVIDER' &&
      !data.organisationName
    ) {
      ctx.addIssue({
        code: 'custom',
        path: ['organisationName'],
        message: 'Organisation name is required for providers',
      });
    }

  });

  export const loginSchema = z
  .object({
    email: z
      .string()
      .trim()
      .email('Please enter a valid email address')
      .max(254)
      .transform((email) => email.toLowerCase()),

    password: z
      .string()
      .min(1, 'Password is required')
      .max(128),
  })
  .strict();

export type LoginInput = z.infer<typeof loginSchema>;

export type RegisterInput = z.infer<typeof registerSchema>;