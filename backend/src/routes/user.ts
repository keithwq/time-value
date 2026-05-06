import { Router } from 'express';
import { authMiddleware } from '../middleware/auth';
import {
  getProfile,
  getEntitlements,
  updateProfile,
  changePassword,
} from '../controllers/user';

const router = Router();

router.get('/users/profile', authMiddleware, getProfile);
router.get('/users/entitlements', authMiddleware, getEntitlements);
router.put('/users/profile', authMiddleware, updateProfile);
router.post('/users/change-password', authMiddleware, changePassword);

export default router;
