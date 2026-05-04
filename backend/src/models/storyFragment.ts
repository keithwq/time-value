import { queryOne, execute } from '../utils/db';

export interface KeyElements {
  people?: string[];
  places?: string[];
  events?: string[];
  emotions?: string[];
  values?: string[];
}

export interface StoryFragment {
  id: number;
  answer_id: number;
  theme_id: string; // t1, t2, ..., t16
  phase: 'opening' | 'journey' | 'present' | 'blessing';
  content: string;
  key_elements?: KeyElements;
  version: number;
  created_at: Date;
  updated_at: Date;
}

export async function createStoryFragment(
  answerId: number,
  themeId: string,
  phase: string,
  content: string,
  keyElements?: KeyElements
): Promise<StoryFragment> {
  const result = await execute(
    `INSERT INTO story_fragments (answer_id, theme_id, phase, content, key_elements, version)
     VALUES ($1, $2, $3, $4, $5, 1)
     RETURNING *`,
    [answerId, themeId, phase, content, keyElements ? JSON.stringify(keyElements) : null]
  );
  return result.rows[0];
}

export async function getFragmentsByAnswerId(answerId: number): Promise<StoryFragment[]> {
  const result = await execute(
    `SELECT * FROM story_fragments
     WHERE answer_id = $1
     ORDER BY created_at ASC`,
    [answerId]
  );
  return result.rows;
}

export async function getFragmentsByPhase(
  answerId: number,
  phase: string
): Promise<StoryFragment[]> {
  const result = await execute(
    `SELECT * FROM story_fragments
     WHERE answer_id = $1 AND phase = $2
     ORDER BY created_at ASC`,
    [answerId, phase]
  );
  return result.rows;
}

export async function getFragmentByTheme(
  answerId: number,
  themeId: string
): Promise<StoryFragment | null> {
  return queryOne(
    `SELECT * FROM story_fragments
     WHERE answer_id = $1 AND theme_id = $2`,
    [answerId, themeId]
  );
}

export async function updateStoryFragment(
  id: number,
  data: Partial<StoryFragment>
): Promise<StoryFragment> {
  const fields: string[] = [];
  const values: any[] = [];
  let paramIndex = 1;

  if (data.content !== undefined) {
    fields.push(`content = $${paramIndex++}`);
    values.push(data.content);
  }
  if (data.key_elements !== undefined) {
    fields.push(`key_elements = $${paramIndex++}`);
    values.push(data.key_elements ? JSON.stringify(data.key_elements) : null);
  }

  fields.push(`version = version + 1`);
  fields.push(`updated_at = CURRENT_TIMESTAMP`);
  values.push(id);

  const result = await execute(
    `UPDATE story_fragments SET ${fields.join(', ')}
     WHERE id = $${paramIndex}
     RETURNING *`,
    values
  );
  return result.rows[0];
}

export async function deleteStoryFragment(id: number): Promise<void> {
  await execute(
    `DELETE FROM story_fragments WHERE id = $1`,
    [id]
  );
}

export async function deleteFragmentsByAnswerId(answerId: number): Promise<void> {
  await execute(
    `DELETE FROM story_fragments WHERE answer_id = $1`,
    [answerId]
  );
}
