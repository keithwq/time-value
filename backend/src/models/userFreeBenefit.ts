import { PoolClient } from 'pg';
import { queryOne } from '../utils/db';

export interface UserFreeBenefit {
  id: number;
  user_id: number;
  benefit_code: string;
  story_id: number;
  used_at: Date;
}

export async function getUsedFreeBenefit(
  userId: number,
  benefitCode: string
): Promise<UserFreeBenefit | null> {
  return queryOne(
    `SELECT * FROM user_free_benefits
     WHERE user_id = $1 AND benefit_code = $2`,
    [userId, benefitCode]
  );
}

export async function createFreeBenefitUsage(
  client: PoolClient,
  userId: number,
  benefitCode: string,
  storyId: number
): Promise<UserFreeBenefit> {
  const result = await client.query(
    `INSERT INTO user_free_benefits (user_id, benefit_code, story_id, used_at)
     VALUES ($1, $2, $3, CURRENT_TIMESTAMP)
     RETURNING *`,
    [userId, benefitCode, storyId]
  );

  return result.rows[0];
}
