import { queryOne, execute } from '../utils/db';
import crypto from 'crypto';

export interface Share {
  id: number;
  story_id: number;
  share_token: string;
  share_type: 'view' | 'edit';
  created_by: number;
  expires_at?: Date;
  created_at: Date;
}

export async function createShare(
  storyId: number,
  shareType: string,
  expiresIn: number,
  createdBy: number
): Promise<Share> {
  const shareToken = generateShareToken();
  const expiresAt = expiresIn > 0
    ? new Date(Date.now() + expiresIn * 24 * 60 * 60 * 1000)
    : null;

  const result = await execute(
    `INSERT INTO shares (story_id, share_token, share_type, created_by, expires_at)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [storyId, shareToken, shareType, createdBy, expiresAt]
  );
  return result.rows[0];
}

export async function getShareByToken(token: string): Promise<Share | null> {
  return queryOne(
    `SELECT * FROM shares
     WHERE share_token = $1
     AND (expires_at IS NULL OR expires_at > CURRENT_TIMESTAMP)`,
    [token]
  );
}

export async function deleteShare(id: number): Promise<void> {
  await execute(
    `DELETE FROM shares WHERE id = $1`,
    [id]
  );
}

export async function getShareById(id: number): Promise<Share | null> {
  return queryOne(
    `SELECT * FROM shares WHERE id = $1`,
    [id]
  );
}

function generateShareToken(): string {
  return crypto.randomBytes(32).toString('hex');
}
