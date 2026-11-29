import 'dotenv/config';
import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z
    .enum(['development', 'production', 'test'])
    .default('development'),

  PORT: z.coerce.number().int().positive().default(5000),

  CLIENT_URL: z.string().url(),

  DATABASE_URL: z.string().min(1),

  SESSION_COOKIE_NAME: z
    .string()
    .min(1)
    .default('careerbridge_session'),

  SESSION_DURATION_DAYS: z.coerce
    .number()
    .int()
    .min(1)
    .max(30)
    .default(7),
});

const result = envSchema.safeParse(process.env);

if (!result.success) {
  console.error(
    'Invalid environment variables:',
    result.error.flatten().fieldErrors,
  );

  process.exit(1);
}

export const env = result.data;