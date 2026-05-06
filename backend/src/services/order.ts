import { randomUUID } from 'crypto';
import { PoolClient } from 'pg';
import { getProductDefinition, ProductCode } from '../config/monetization';
import {
  getOrderById,
  getOrderByIdForUpdate,
  getPendingOrder,
  createOrder as insertOrder,
  markOrderPaid,
} from '../models/order';
import { getStoryById } from '../models/story';
import { createUserPurchase, getActiveUserPurchase, getUserPurchaseByOrderId } from '../models/userPurchase';
import { transaction } from '../utils/db';

export interface CreateOrderInput {
  userId: number;
  productCode: ProductCode;
  storyId: number;
}

export async function createOrder(input: CreateOrderInput) {
  const story = await getStoryById(input.storyId);
  if (!story) {
    const err = new Error('Story not found');
    (err as Error & { code?: number }).code = 404;
    throw err;
  }

  if (story.user_id !== input.userId) {
    const err = new Error('Forbidden: You can only order your own stories');
    (err as Error & { code?: number }).code = 403;
    throw err;
  }

  const existingPurchase = await getActiveUserPurchase(input.userId, input.productCode, input.storyId);
  if (existingPurchase) {
    const err = new Error('This entitlement has already been purchased for the story');
    (err as Error & { code?: number }).code = 409;
    throw err;
  }

  const pendingOrder = await getPendingOrder(input.userId, input.productCode, input.storyId);
  if (pendingOrder) {
    return pendingOrder;
  }

  const product = getProductDefinition(input.productCode);
  const orderNo = buildOrderNo();

  return insertOrder({
    userId: input.userId,
    productCode: input.productCode,
    orderNo,
    amountCents: product.amountCents,
    storyId: input.storyId,
    payloadJson: {
      title: product.title,
      description: product.description,
    },
  });
}

export async function getOrderDetail(orderId: number, userId: number) {
  const order = await getOrderById(orderId);
  if (!order) {
    const err = new Error('Order not found');
    (err as Error & { code?: number }).code = 404;
    throw err;
  }

  if (order.user_id !== userId) {
    const err = new Error('Forbidden: You can only view your own orders');
    (err as Error & { code?: number }).code = 403;
    throw err;
  }

  return order;
}

export async function markOrderPaidAndGrantEntitlement(orderId: number, userId: number) {
  return transaction(async (client: PoolClient) => {
    const order = await getOrderByIdForUpdate(client, orderId);
    if (!order) {
      const err = new Error('Order not found');
      (err as Error & { code?: number }).code = 404;
      throw err;
    }

    if (order.user_id !== userId) {
      const err = new Error('Forbidden: You can only update your own orders');
      (err as Error & { code?: number }).code = 403;
      throw err;
    }

    if (order.status === 'paid' || order.status === 'fulfilled') {
      const existingPurchase = await getUserPurchaseByOrderId(order.id);
      if (!existingPurchase) {
        const err = new Error('Paid order is missing entitlement record');
        (err as Error & { code?: number }).code = 409;
        throw err;
      }

      return order;
    }

    const paidOrder = await markOrderPaid(client, order.id);
    const existingPurchase = await getUserPurchaseByOrderId(order.id);
    if (!existingPurchase) {
      await createUserPurchase(client, userId, order.id, order.product_code, order.story_id);
    }

    return paidOrder;
  });
}

function buildOrderNo(): string {
  const now = new Date();
  const stamp = [
    now.getUTCFullYear(),
    String(now.getUTCMonth() + 1).padStart(2, '0'),
    String(now.getUTCDate()).padStart(2, '0'),
    String(now.getUTCHours()).padStart(2, '0'),
    String(now.getUTCMinutes()).padStart(2, '0'),
    String(now.getUTCSeconds()).padStart(2, '0'),
  ].join('');

  return `TV${stamp}${randomUUID().replace(/-/g, '').slice(0, 8).toUpperCase()}`;
}
