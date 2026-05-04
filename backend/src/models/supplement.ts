import { query, queryOne, execute } from '../utils/db';

export interface Supplement {
  id: number;
  story_id: number;
  contributor_id?: number;
  contributor_name: string;
  contributor_relation: string;
  content: string;
  status: 'pending' | 'approved' | 'rejected';
  created_at: Date;
  updated_at: Date;
}

export async function createSupplement(
  storyId: number,
  contributorName: string,
  relation: string,
  content: string
): Promise<Supplement> {
  const result = await execute(
    `INSERT INTO supplements (story_id, contributor_name, contributor_relation, content, status)
     VALUES ($1, $2, $3, $4, 'pending')
     RETURNING *`,
    [storyId, contributorName, relation, content]
  );
  return result.rows[0];
}

export async function getSupplementsByStory(
  storyId: number,
  status?: string,
  page?: number,
  limit?: number
): Promise<{ items: Supplement[]; total: number }> {
  let countSql = `SELECT COUNT(*) as total FROM supplements WHERE story_id = $1`;
  let dataSql = `SELECT * FROM supplements WHERE story_id = $1`;
  const params: any[] = [storyId];
  let paramIndex = 2;

  if (status) {
    countSql += ` AND status = $${paramIndex}`;
    dataSql += ` AND status = $${paramIndex}`;
    params.push(status);
    paramIndex++;
  }

  const countResult = await queryOne(countSql, params);
  const total = parseInt(countResult?.total || '0', 10);

  dataSql += ` ORDER BY created_at DESC`;

  if (page !== undefined && limit !== undefined) {
    const offset = (page - 1) * limit;
    dataSql += ` LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
    params.push(limit, offset);
  }

  const items = await query(dataSql, params);

  return { items, total };
}

export async function approveSupplement(id: number): Promise<Supplement> {
  const result = await execute(
    `UPDATE supplements
     SET status = 'approved', updated_at = CURRENT_TIMESTAMP
     WHERE id = $1
     RETURNING *`,
    [id]
  );
  return result.rows[0];
}

export async function rejectSupplement(id: number): Promise<Supplement> {
  const result = await execute(
    `UPDATE supplements
     SET status = 'rejected', updated_at = CURRENT_TIMESTAMP
     WHERE id = $1
     RETURNING *`,
    [id]
  );
  return result.rows[0];
}

export async function getSupplementById(id: number): Promise<Supplement | null> {
  return queryOne(
    `SELECT * FROM supplements WHERE id = $1`,
    [id]
  );
}
