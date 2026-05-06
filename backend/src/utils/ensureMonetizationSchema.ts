import { query } from './db';

const MONETIZATION_SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS orders (
  id SERIAL PRIMARY KEY,
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  product_code VARCHAR(50) NOT NULL,
  order_no VARCHAR(64) UNIQUE NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'pending',
  amount_cents INT NOT NULL,
  story_id INT NOT NULL REFERENCES stories(id) ON DELETE CASCADE,
  payload_json JSONB,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  paid_at TIMESTAMP
);

CREATE TABLE IF NOT EXISTS user_free_benefits (
  id SERIAL PRIMARY KEY,
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  benefit_code VARCHAR(50) NOT NULL,
  story_id INT NOT NULL REFERENCES stories(id) ON DELETE CASCADE,
  used_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS user_purchases (
  id SERIAL PRIMARY KEY,
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  order_id INT NOT NULL UNIQUE REFERENCES orders(id) ON DELETE CASCADE,
  product_code VARCHAR(50) NOT NULL,
  story_id INT NOT NULL REFERENCES stories(id) ON DELETE CASCADE,
  status VARCHAR(20) NOT NULL DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  consumed_at TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_orders_user_id ON orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_story_id ON orders(story_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_product_code ON orders(product_code);
CREATE UNIQUE INDEX IF NOT EXISTS uq_orders_pending_user_product_story
  ON orders(user_id, product_code, story_id)
  WHERE status = 'pending';
CREATE INDEX IF NOT EXISTS idx_user_free_benefits_user_id ON user_free_benefits(user_id);
CREATE INDEX IF NOT EXISTS idx_user_free_benefits_benefit_code ON user_free_benefits(benefit_code);
CREATE INDEX IF NOT EXISTS idx_user_purchases_user_id ON user_purchases(user_id);
CREATE INDEX IF NOT EXISTS idx_user_purchases_story_id ON user_purchases(story_id);
CREATE INDEX IF NOT EXISTS idx_user_purchases_product_code ON user_purchases(product_code);
CREATE INDEX IF NOT EXISTS idx_user_purchases_status ON user_purchases(status);
CREATE UNIQUE INDEX IF NOT EXISTS uq_user_purchases_active_user_product_story
  ON user_purchases(user_id, product_code, story_id)
  WHERE status = 'active';
`;

export async function ensureMonetizationSchema(): Promise<void> {
  await query(MONETIZATION_SCHEMA_SQL);
}
