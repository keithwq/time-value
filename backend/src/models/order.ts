import { PoolClient } from 'pg';
import { execute, queryOne } from '../utils/db';
import { OrderStatus, ProductCode } from '../config/monetization';

export interface Order {
  id: number;
  user_id: number;
  product_code: ProductCode;
  order_no: string;
  status: OrderStatus;
  amount_cents: number;
  story_id: number;
  payload_json?: Record<string, unknown> | null;
  created_at: Date;
  updated_at: Date;
  paid_at?: Date | null;
}

export interface CreateOrderParams {
  userId: number;
  productCode: ProductCode;
  orderNo: string;
  amountCents: number;
  storyId: number;
  payloadJson?: Record<string, unknown>;
}

export async function createOrder(params: CreateOrderParams): Promise<Order> {
  const result = await execute(
    `INSERT INTO orders (user_id, product_code, order_no, status, amount_cents, story_id, payload_json)
     VALUES ($1, $2, $3, 'pending', $4, $5, $6)
     RETURNING *`,
    [
      params.userId,
      params.productCode,
      params.orderNo,
      params.amountCents,
      params.storyId,
      params.payloadJson ? JSON.stringify(params.payloadJson) : null,
    ]
  );

  return result.rows[0];
}

export async function getOrderById(id: number): Promise<Order | null> {
  return queryOne('SELECT * FROM orders WHERE id = $1', [id]);
}

export async function getPendingOrder(
  userId: number,
  productCode: ProductCode,
  storyId: number
): Promise<Order | null> {
  return queryOne(
    `SELECT * FROM orders
     WHERE user_id = $1
       AND product_code = $2
       AND story_id = $3
       AND status = 'pending'
     ORDER BY id DESC
     LIMIT 1`,
    [userId, productCode, storyId]
  );
}

export async function getOrderByIdForUpdate(
  client: PoolClient,
  id: number
): Promise<Order | null> {
  const result = await client.query('SELECT * FROM orders WHERE id = $1 FOR UPDATE', [id]);
  return result.rows[0] || null;
}

export async function markOrderPaid(client: PoolClient, id: number): Promise<Order> {
  const result = await client.query(
    `UPDATE orders
     SET status = 'paid',
         paid_at = CURRENT_TIMESTAMP,
         updated_at = CURRENT_TIMESTAMP
     WHERE id = $1
     RETURNING *`,
    [id]
  );

  return result.rows[0];
}

export async function markOrderFulfilled(client: PoolClient, id: number): Promise<Order> {
  const result = await client.query(
    `UPDATE orders
     SET status = 'fulfilled',
         updated_at = CURRENT_TIMESTAMP
     WHERE id = $1
     RETURNING *`,
    [id]
  );

  return result.rows[0];
}
