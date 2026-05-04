import { queryOne } from '../utils/db';

export interface Questionnaire {
  id: number;
  title: string;
  description?: string;
  version: number;
  questions: any[];
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

export async function getActiveQuestionnaire(): Promise<Questionnaire | null> {
  return queryOne(
    `SELECT * FROM questionnaires
     WHERE is_active = true
     ORDER BY created_at DESC
     LIMIT 1`
  );
}

export async function getQuestionnaireById(id: number): Promise<Questionnaire | null> {
  return queryOne(
    `SELECT * FROM questionnaires
     WHERE id = $1`,
    [id]
  );
}
