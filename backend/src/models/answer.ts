import { queryOne, execute } from '../utils/db';

export interface Answer {
  id: number;
  user_id: number;
  questionnaire_id: number;
  answers: Record<string, any>;
  status: 'draft' | 'submitted';
  created_at: Date;
  updated_at: Date;
}

export async function saveAnswer(
  userId: number,
  questionnaireId: number,
  answers: Record<string, any>
): Promise<Answer> {
  const result = await execute(
    `INSERT INTO answers (user_id, questionnaire_id, answers, status)
     VALUES ($1, $2, $3, 'draft')
     ON CONFLICT (user_id, questionnaire_id)
     DO UPDATE SET
       answers = EXCLUDED.answers,
       status = 'draft',
       updated_at = CURRENT_TIMESTAMP
     RETURNING *`,
    [userId, questionnaireId, JSON.stringify(answers)]
  );
  return result.rows[0];
}

export async function getAnswerByUser(
  userId: number,
  questionnaireId: number
): Promise<Answer | null> {
  return queryOne(
    `SELECT * FROM answers
     WHERE user_id = $1 AND questionnaire_id = $2`,
    [userId, questionnaireId]
  );
}

export async function submitAnswer(answerId: number): Promise<Answer> {
  const result = await execute(
    `UPDATE answers
     SET status = 'submitted', updated_at = CURRENT_TIMESTAMP
     WHERE id = $1
     RETURNING *`,
    [answerId]
  );
  return result.rows[0];
}

export async function getAnswerById(id: number): Promise<Answer | null> {
  return queryOne(
    `SELECT * FROM answers WHERE id = $1`,
    [id]
  );
}
