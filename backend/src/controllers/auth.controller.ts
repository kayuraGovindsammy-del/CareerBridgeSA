import type {
  Request,
  Response,
  NextFunction,
} from 'express';

import { registerSchema } from '../validators/auth.validator.js';
import { registerUser } from '../services/auth.service.js';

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