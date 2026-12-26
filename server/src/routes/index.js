import { Router } from 'express';
import healthRoutes from './healthRoutes.js';
import authRoutes from './authRoutes.js';
import profileRoutes from './profileRoutes.js';
import habitRoutes from './habitRoutes.js';
import economyRoutes from './economyRoutes.js';

const router = Router();

router.use('/health', healthRoutes);
router.use('/auth', authRoutes);
router.use('/profile', profileRoutes);
router.use('/habits', habitRoutes);
router.use('/', economyRoutes);

export default router;
