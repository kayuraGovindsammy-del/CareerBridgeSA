import { Router } from 'express';

import {
  getApplicantDashboard,
  getProviderDashboard,
  getAdminDashboard,
} from '../controllers/dashboard.controller.js';

import {
  requireAuth,
} from '../middleware/auth.middleware.js';

import {
  requireRole,
} from '../middleware/authorize.middleware.js';

const router = Router();

router.get(
  '/applicant',
  requireAuth,
  requireRole('APPLICANT'),
  getApplicantDashboard,
);

router.get(
  '/provider',
  requireAuth,
  requireRole('PROVIDER'),
  getProviderDashboard,
);

router.get(
  '/admin',
  requireAuth,
  requireRole('ADMIN'),
  getAdminDashboard,
);

export default router;