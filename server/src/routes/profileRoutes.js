import { Router } from 'express';
import {
  getProfile,
  updateProfile,
} from '../controllers/profileController.js';
import { requireCsrf } from '../middleware/csrfProtection.js';
import { requireAuth } from '../middleware/requireAuth.js';

const router = Router();

router.get('/', requireAuth, getProfile);
router.patch('/', requireAuth, requireCsrf, updateProfile);

export default router;
