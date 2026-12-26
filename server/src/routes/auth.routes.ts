import { Router } from 'express';
import { requireAdmin } from '../middleware/requireAdmin.js';
import {
  authLoginRateLimiter,
  authPasswordRateLimiter,
} from '../middleware/rateLimiters.js';
import {
  getCurrentAdmin,
  loginAdmin,
  logoutAdmin,
  updateAdminPassword,
  updateAdminProfile,
} from '../controllers/auth.controller.js';

export const authRouter = Router();

authRouter.post('/login', authLoginRateLimiter, loginAdmin);
authRouter.post('/logout', logoutAdmin);
authRouter.get('/me', requireAdmin, getCurrentAdmin);
authRouter.patch('/profile', requireAdmin, updateAdminProfile);
authRouter.patch(
  '/password',
  requireAdmin,
  authPasswordRateLimiter,
  updateAdminPassword
);
