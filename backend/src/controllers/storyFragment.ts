import { Response } from 'express';
import { generateStoryFragmentForTheme } from '../services/storyFragment';
import { generateStageSample } from '../services/ai';
import { success, error } from '../utils/response';
import { AuthRequest } from '../middleware/auth';

export async function generateFragment(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { answer_id, theme_id } = req.body;

    if (!answer_id || !theme_id) {
      res.status(400).json(error(400, 'answer_id and theme_id are required'));
      return;
    }

    const result = await generateStoryFragmentForTheme(answer_id, theme_id);
    res.json(success(result));
  } catch (err: any) {
    const code = err.code || 500;
    res.status(code).json(error(code, err.message));
  }
}

export async function generateStagePreview(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { items, interviewer_name } = req.body;

    if (!Array.isArray(items)) {
      res.status(400).json(error(400, 'items must be an array'));
      return;
    }

    const result = await generateStageSample(items, interviewer_name);
    res.json(success({ content: result.trim() }));
  } catch (err: any) {
    const code = err.code || 500;
    res.status(code).json(error(code, err.message));
  }
}
