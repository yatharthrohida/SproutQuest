import { Router } from 'express';
import {
  getCurrentUser,
  login,
  logout,
  register,
} from '../controllers/authController.js';
import {
  loginRateLimiter,
  registerRateLimiter,
} from '../middleware/authRateLimiter.js';
import {
  issueCsrfToken,
  requireCsrf,
} from '../middleware/csrfProtection.js';
import { requireAuth } from '../middleware/requireAuth.js';

const router = Router();

router.get('/csrf', issueCsrfToken);
router.post('/register', registerRateLimiter, requireCsrf, register);
router.post('/login', loginRateLimiter, requireCsrf, login);
router.get('/me', requireAuth, getCurrentUser);
router.post('/logout', requireCsrf, logout);

export default router;
