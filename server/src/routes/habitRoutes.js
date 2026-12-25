import { Router } from 'express';
import {
  addHabit,
  editHabit,
  getHabits,
  getProgress,
  importHabits,
  markHabitComplete,
  removeHabit,
  removeHabitCompletion,
} from '../controllers/habitController.js';
import { requireCsrf } from '../middleware/csrfProtection.js';
import { requireAuth } from '../middleware/requireAuth.js';

const router = Router();

router.use(requireAuth);

router.get('/', getHabits);
router.get('/progress', getProgress);
router.post('/', requireCsrf, addHabit);
router.post('/import', requireCsrf, importHabits);
router.patch('/:id', requireCsrf, editHabit);
router.delete('/:id', requireCsrf, removeHabit);
router.post('/:id/completions', requireCsrf, markHabitComplete);
router.delete('/:id/completions/:date', requireCsrf, removeHabitCompletion);

export default router;
