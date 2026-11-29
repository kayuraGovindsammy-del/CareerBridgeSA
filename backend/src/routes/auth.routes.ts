import { Router } from 'express';
import rateLimit from 'express-rate-limit';

import {
  register,
  login,
  logout,
  getCurrentUser,
} from '../controllers/auth.controller.js';

import {
  requireAuth,
} from '../middleware/auth.middleware.js';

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

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 15,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  skipSuccessfulRequests: true,

  message: {
    success: false,
    error: {
      code: 'TOO_MANY_REQUESTS',
      message:
        'Too many login attempts. Please try again later.',
    },
  },
});

router.post(
  '/register',
  registerLimiter,
  register,
);

router.post(
  '/login',
  loginLimiter,
  login,
);

router.post('/logout', logout);

router.get('/me', requireAuth, getCurrentUser);

export default router;