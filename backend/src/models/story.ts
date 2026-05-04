import { queryOne, execute } from '../utils/db';

export interface Story {
  id: number;
  user_id: number;
  title?: string;
  content: string;
  summary?: string;
  version: number;
  status: 'draft' | 'published';
  ai_generated: boolean;
  created_at: Date;
  updated_at: Date;
}

export async function createStory(
  userId: number,
  title: string,
  content: string,
  aiGenerated: boolean
): Promise<Story> {
  const result = await execute(
    `INSERT INTO stories (user_id, title, content, ai_generated, status, version)
     VALUES ($1, $2, $3, $4, 'draft', 1)
     RETURNING *`,
    [userId, title, content, aiGenerated]
  );
  return result.rows[0];
}

export async function getStoryById(id: number): Promise<Story | null> {
  return queryOne(
    `SELECT * FROM stories WHERE id = $1`,
    [id]
  );
}

export async function updateStory(id: number, data: Partial<Story>): Promise<Story> {
  const fields: string[] = [];
  const values: any[] = [];
  let paramIndex = 1;

  if (data.title !== undefined) {
    fields.push(`title = $${paramIndex++}`);
    values.push(data.title);
  }
  if (data.content !== undefined) {
    fields.push(`content = $${paramIndex++}`);
    values.push(data.content);
  }
  if (data.summary !== undefined) {
    fields.push(`summary = $${paramIndex++}`);
    values.push(data.summary);
  }

  fields.push(`version = version + 1`);
  fields.push(`updated_at = CURRENT_TIMESTAMP`);
  values.push(id);

  const result = await execute(
    `UPDATE stories SET ${fields.join(', ')}
     WHERE id = $${paramIndex}
     RETURNING *`,
    values
  );
  return result.rows[0];
}

export async function publishStory(id: number): Promise<Story> {
  const result = await execute(
    `UPDATE stories
     SET status = 'published', updated_at = CURRENT_TIMESTAMP
     WHERE id = $1
     RETURNING *`,
    [id]
  );
  return result.rows[0];
}

export async function deleteStory(id: number): Promise<void> {
  await execute(
    `DELETE FROM stories WHERE id = $1`,
    [id]
  );
}
