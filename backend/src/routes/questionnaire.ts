import { Router } from 'express';
import { authMiddleware } from '../middleware/auth';
import {
  getCurrent,
  getAnswers,
  saveAnswers,
  submitAnswers,
} from '../controllers/questionnaire';

const router = Router();

router.get('/questionnaires/current', authMiddleware, getCurrent);
router.get('/answers/current', authMiddleware, getAnswers);
router.post('/answers/save', authMiddleware, saveAnswers);
router.post('/answers/submit', authMiddleware, submitAnswers);

export default router;
