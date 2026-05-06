import { PoolClient } from 'pg';
import { query, queryOne } from '../utils/db';
import { ProductCode, PurchaseStatus } from '../config/monetization';

export interface UserPurchase {
  id: number;
  user_id: number;
  order_id: number;
  product_code: ProductCode;
  story_id: number;
  status: PurchaseStatus;
  created_at: Date;
  updated_at: Date;
  consumed_at?: Date | null;
}

export async function createUserPurchase(
  client: PoolClient,
  userId: number,
  orderId: number,
  productCode: ProductCode,
  storyId: number
): Promise<UserPurchase> {
  const result = await client.query(
    `INSERT INTO user_purchases (user_id, order_id, product_code, story_id, status)
     VALUES ($1, $2, $3, $4, 'active')
     RETURNING *`,
    [userId, orderId, productCode, storyId]
  );

  return result.rows[0];
}

export async function getUserPurchaseByOrderId(orderId: number): Promise<UserPurchase | null> {
  return queryOne('SELECT * FROM user_purchases WHERE order_id = $1', [orderId]);
}

export async function getActiveUserPurchase(
  userId: number,
  productCode: ProductCode,
  storyId: number
): Promise<UserPurchase | null> {
  return queryOne(
    `SELECT * FROM user_purchases
     WHERE user_id = $1
       AND product_code = $2
       AND story_id = $3
       AND status = 'active'
     ORDER BY id ASC
     LIMIT 1`,
    [userId, productCode, storyId]
  );
}

export async function consumeUserPurchase(
  client: PoolClient,
  purchaseId: number
): Promise<UserPurchase | null> {
  const result = await client.query(
    `UPDATE user_purchases
     SET status = 'consumed',
         consumed_at = CURRENT_TIMESTAMP,
         updated_at = CURRENT_TIMESTAMP
     WHERE id = $1 AND status = 'active'
     RETURNING *`,
    [purchaseId]
  );

  return result.rows[0] || null;
}

export async function listUserPurchases(userId: number): Promise<UserPurchase[]> {
  return query(
    `SELECT * FROM user_purchases
     WHERE user_id = $1
     ORDER BY created_at DESC`,
    [userId]
  );
}
