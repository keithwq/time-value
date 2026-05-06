import { Response } from 'express';
import { isProductCode } from '../config/monetization';
import { AuthRequest } from '../middleware/auth';
import { createOrder, getOrderDetail, markOrderPaidAndGrantEntitlement } from '../services/order';
import { error, success } from '../utils/response';

export async function createOrderController(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { product_code, story_id } = req.body;

    if (!product_code || !story_id) {
      res.status(400).json(error(400, 'product_code and story_id are required'));
      return;
    }

    const productCode = String(product_code);

    if (!isProductCode(productCode)) {
      res.status(400).json(error(400, 'Invalid product_code'));
      return;
    }

    const order = await createOrder({
      userId: req.user!.userId,
      productCode,
      storyId: Number(story_id),
    });

    res.status(201).json(success(order));
  } catch (err: any) {
    const code = err.code || 500;
    res.status(code).json(error(code, err.message));
  }
}

export async function getOrderController(req: AuthRequest, res: Response): Promise<void> {
  try {
    const orderId = parseInt(req.params.id, 10);
    if (isNaN(orderId)) {
      res.status(400).json(error(400, 'Invalid order ID'));
      return;
    }

    const order = await getOrderDetail(orderId, req.user!.userId);
    res.json(success(order));
  } catch (err: any) {
    const code = err.code || 500;
    res.status(code).json(error(code, err.message));
  }
}

export async function markOrderPaidController(req: AuthRequest, res: Response): Promise<void> {
  try {
    const orderId = parseInt(req.params.id, 10);
    if (isNaN(orderId)) {
      res.status(400).json(error(400, 'Invalid order ID'));
      return;
    }

    const order = await markOrderPaidAndGrantEntitlement(orderId, req.user!.userId);
    res.json(success(order));
  } catch (err: any) {
    const code = err.code || 500;
    res.status(code).json(error(code, err.message));
  }
}
