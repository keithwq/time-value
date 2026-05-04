import { Router } from 'express';
import { authMiddleware } from '../middleware/auth';
import {
  create,
  getContent,
  deleteShareController,
} from '../controllers/share';

const router = Router();

router.post('/shares', authMiddleware, create);
router.get('/shares/:token', getContent);
router.delete('/shares/:id', authMiddleware, deleteShareController);

export default router;
