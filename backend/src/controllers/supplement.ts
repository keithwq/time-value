import { Response } from 'express';
import {
  createSupplement,
  getSupplementsByStory,
  approveSupplement,
  rejectSupplement,
  getSupplementById,
} from '../models/supplement';
import { getStoryById } from '../models/story';
import { success, error } from '../utils/response';
import { AuthRequest } from '../middleware/auth';

const VALID_RELATIONS = ['child', 'student', 'friend', 'colleague', 'other'];
const MAX_NAME_LENGTH = 100;
const MAX_CONTENT_LENGTH = 10000;

export async function create(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { story_id, contributor_name, contributor_relation, content } = req.body;

    if (!story_id || !contributor_name || !contributor_relation || !content) {
      res.status(400).json(error(400, 'Missing required fields'));
      return;
    }

    if (contributor_name.length > MAX_NAME_LENGTH) {
      res.status(400).json(error(400, `contributor_name must be less than ${MAX_NAME_LENGTH} characters`));
      return;
    }

    if (content.length > MAX_CONTENT_LENGTH) {
      res.status(400).json(error(400, `content must be less than ${MAX_CONTENT_LENGTH} characters`));
      return;
    }

    if (!VALID_RELATIONS.includes(contributor_relation)) {
      res.status(400).json(error(400, `contributor_relation must be one of: ${VALID_RELATIONS.join(', ')}`));
      return;
    }

    const story = await getStoryById(story_id);
    if (!story) {
      res.status(404).json(error(404, 'Story not found'));
      return;
    }

    const supplement = await createSupplement(
      story_id,
      contributor_name,
      contributor_relation,
      content
    );
    res.json(success({ id: supplement.id }));
  } catch (err: any) {
    res.status(500).json(error(500, err.message));
  }
}

export async function getList(req: AuthRequest, res: Response): Promise<void> {
  try {
    const storyId = parseInt(req.params.id, 10);
    const { status, page = 1, limit = 10 } = req.query;

    if (isNaN(storyId)) {
      res.status(400).json(error(400, 'Invalid story ID'));
      return;
    }

    const story = await getStoryById(storyId);
    if (!story) {
      res.status(404).json(error(404, 'Story not found'));
      return;
    }

    const pageNum = parseInt(page as string, 10);
    const limitNum = parseInt(limit as string, 10);

    if (isNaN(pageNum) || pageNum < 1) {
      res.status(400).json(error(400, 'Invalid page number'));
      return;
    }

    if (isNaN(limitNum) || limitNum < 1 || limitNum > 100) {
      res.status(400).json(error(400, 'Invalid limit (must be 1-100)'));
      return;
    }

    const { items, total } = await getSupplementsByStory(
      storyId,
      status as string | undefined,
      pageNum,
      limitNum
    );

    res.json(success({
      total,
      page: pageNum,
      limit: limitNum,
      items,
    }));
  } catch (err: any) {
    res.status(500).json(error(500, err.message));
  }
}

export async function approve(req: AuthRequest, res: Response): Promise<void> {
  try {
    const supplementId = parseInt(req.params.id, 10);

    if (isNaN(supplementId)) {
      res.status(400).json(error(400, 'Invalid supplement ID'));
      return;
    }

    const supplement = await getSupplementById(supplementId);
    if (!supplement) {
      res.status(404).json(error(404, 'Supplement not found'));
      return;
    }

    const story = await getStoryById(supplement.story_id);
    if (!story) {
      res.status(404).json(error(404, 'Story not found'));
      return;
    }

    if (story.user_id !== req.user!.userId) {
      res.status(403).json(error(403, 'Forbidden: Only the story owner can approve supplements'));
      return;
    }

    const approved = await approveSupplement(supplementId);
    res.json(success({ id: approved.id, status: approved.status }));
  } catch (err: any) {
    res.status(500).json(error(500, err.message));
  }
}

export async function reject(req: AuthRequest, res: Response): Promise<void> {
  try {
    const supplementId = parseInt(req.params.id, 10);

    if (isNaN(supplementId)) {
      res.status(400).json(error(400, 'Invalid supplement ID'));
      return;
    }

    const supplement = await getSupplementById(supplementId);
    if (!supplement) {
      res.status(404).json(error(404, 'Supplement not found'));
      return;
    }

    const story = await getStoryById(supplement.story_id);
    if (!story) {
      res.status(404).json(error(404, 'Story not found'));
      return;
    }

    if (story.user_id !== req.user!.userId) {
      res.status(403).json(error(403, 'Forbidden: Only the story owner can reject supplements'));
      return;
    }

    const rejected = await rejectSupplement(supplementId);
    res.json(success({ id: rejected.id, status: rejected.status }));
  } catch (err: any) {
    res.status(500).json(error(500, err.message));
  }
}
