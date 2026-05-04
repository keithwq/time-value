import { Router } from 'express';
import { authMiddleware } from '../middleware/auth';
import {
  generate,
  getDetail,
  update,
  publish,
  deleteStoryController,
  polish,
} from '../controllers/story';

const router = Router();

router.post('/stories/generate', authMiddleware, generate);
router.get('/stories/:id', authMiddleware, getDetail);
router.put('/stories/:id', authMiddleware, update);
router.post('/stories/:id/publish', authMiddleware, publish);
router.delete('/stories/:id', authMiddleware, deleteStoryController);
router.post('/stories/:id/polish', authMiddleware, polish);

export default router;
