import { Router } from 'express';
import rateLimit from 'express-rate-limit';

import { register } from '../controllers/auth.controller.js';

const router = Router();

const registerLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-7',
  legacyHeaders: false,

  message: {
    success: false,
    error: {
      code: 'TOO_MANY_REQUESTS',
      message:
        'Too many registration attempts. Please try again later.',
    },
  },
});

router.post('/register', registerLimiter, register);

export default router;