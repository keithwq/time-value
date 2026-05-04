import { Router } from 'express';
import { authMiddleware } from '../middleware/auth';
import {
  create,
  getList,
  approve,
  reject,
} from '../controllers/supplement';

const router = Router();

router.post('/supplements', authMiddleware, create);
router.get('/stories/:id/supplements', authMiddleware, getList);
router.put('/supplements/:id/approve', authMiddleware, approve);
router.put('/supplements/:id/reject', authMiddleware, reject);

export default router;
