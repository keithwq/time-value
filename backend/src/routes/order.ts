import { Router } from 'express';
import { authMiddleware } from '../middleware/auth';
import {
  createOrderController,
  getOrderController,
  markOrderPaidController,
} from '../controllers/order';

const router = Router();

router.post('/orders', authMiddleware, createOrderController);
router.get('/orders/:id', authMiddleware, getOrderController);
router.post('/orders/:id/mark-paid', authMiddleware, markOrderPaidController);

export default router;
