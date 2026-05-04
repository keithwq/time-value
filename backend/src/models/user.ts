import { queryOne, execute } from '../utils/db';

export interface User {
  id: number;
  phone: string;
  password_hash: string;
  name: string;
  avatar_url?: string;
  bio?: string;
  role: 'user' | 'admin';
  created_at: Date;
  updated_at: Date;
  deleted_at?: Date;
}

export async function createUser(
  phone: string,
  passwordHash: string,
  name: string
): Promise<User> {
  const result = await execute(
    `INSERT INTO users (phone, password_hash, name)
     VALUES ($1, $2, $3)
     RETURNING *`,
    [phone, passwordHash, name]
  );
  return result.rows[0];
}

export async function getUserByPhone(phone: string): Promise<User | null> {
  return queryOne(
    `SELECT * FROM users
     WHERE phone = $1 AND deleted_at IS NULL`,
    [phone]
  );
}

export async function getUserById(id: number): Promise<User | null> {
  return queryOne(
    `SELECT * FROM users
     WHERE id = $1 AND deleted_at IS NULL`,
    [id]
  );
}

export async function updateUser(id: number, data: Partial<User>): Promise<User> {
  const fields: string[] = [];
  const values: any[] = [];
  let paramIndex = 1;

  if (data.name !== undefined) {
    fields.push(`name = $${paramIndex++}`);
    values.push(data.name);
  }
  if (data.avatar_url !== undefined) {
    fields.push(`avatar_url = $${paramIndex++}`);
    values.push(data.avatar_url);
  }
  if (data.bio !== undefined) {
    fields.push(`bio = $${paramIndex++}`);
    values.push(data.bio);
  }
  if (data.password_hash !== undefined) {
    fields.push(`password_hash = $${paramIndex++}`);
    values.push(data.password_hash);
  }

  fields.push(`updated_at = CURRENT_TIMESTAMP`);
  values.push(id);

  const result = await execute(
    `UPDATE users SET ${fields.join(', ')}
     WHERE id = $${paramIndex}
     RETURNING *`,
    values
  );
  return result.rows[0];
}

export async function deleteUser(id: number): Promise<void> {
  await execute(
    `UPDATE users SET deleted_at = CURRENT_TIMESTAMP
     WHERE id = $1`,
    [id]
  );
}
