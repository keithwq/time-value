import { Response } from 'express';
import { generateStory, polishStory } from '../services/story';
import { ENTITLEMENT_TYPES, isEntitlementType } from '../config/monetization';
import { getStoryById, updateStory, publishStory, deleteStory } from '../models/story';
import { success, error } from '../utils/response';
import { AuthRequest } from '../middleware/auth';

export async function generate(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { answer_id } = req.body;

    if (!answer_id) {
      res.status(400).json(error(400, 'answer_id is required'));
      return;
    }

    const result = await generateStory(answer_id, req.user!.userId);
    res.json(success(result));
  } catch (err: any) {
    const code = err.code || 500;
    res.status(code).json(error(code, err.message));
  }
}

export async function getDetail(req: AuthRequest, res: Response): Promise<void> {
  try {
    const storyId = parseInt(req.params.id, 10);

    if (isNaN(storyId)) {
      res.status(400).json(error(400, 'Invalid story ID'));
      return;
    }

    const story = await getStoryById(storyId);
    if (!story) {
      res.status(404).json(error(404, 'Story not found'));
      return;
    }

    if (story.user_id !== req.user!.userId) {
      res.status(403).json(error(403, 'Forbidden: You can only view your own stories'));
      return;
    }

    res.json(success(story));
  } catch (err: any) {
    res.status(500).json(error(500, err.message));
  }
}

export async function update(req: AuthRequest, res: Response): Promise<void> {
  try {
    const storyId = parseInt(req.params.id, 10);
    const { title, content } = req.body;

    if (isNaN(storyId)) {
      res.status(400).json(error(400, 'Invalid story ID'));
      return;
    }

    const story = await getStoryById(storyId);
    if (!story) {
      res.status(404).json(error(404, 'Story not found'));
      return;
    }

    if (story.user_id !== req.user!.userId) {
      res.status(403).json(error(403, 'Forbidden: You can only update your own stories'));
      return;
    }

    const updated = await updateStory(storyId, { title, content });
    res.json(success(updated));
  } catch (err: any) {
    res.status(500).json(error(500, err.message));
  }
}

export async function publish(req: AuthRequest, res: Response): Promise<void> {
  try {
    const storyId = parseInt(req.params.id, 10);

    if (isNaN(storyId)) {
      res.status(400).json(error(400, 'Invalid story ID'));
      return;
    }

    const story = await getStoryById(storyId);
    if (!story) {
      res.status(404).json(error(404, 'Story not found'));
      return;
    }

    if (story.user_id !== req.user!.userId) {
      res.status(403).json(error(403, 'Forbidden: You can only publish your own stories'));
      return;
    }

    const published = await publishStory(storyId);
    res.json(success(published));
  } catch (err: any) {
    res.status(500).json(error(500, err.message));
  }
}

export async function deleteStoryController(req: AuthRequest, res: Response): Promise<void> {
  try {
    const storyId = parseInt(req.params.id, 10);

    if (isNaN(storyId)) {
      res.status(400).json(error(400, 'Invalid story ID'));
      return;
    }

    const story = await getStoryById(storyId);
    if (!story) {
      res.status(404).json(error(404, 'Story not found'));
      return;
    }

    if (story.user_id !== req.user!.userId) {
      res.status(403).json(error(403, 'Forbidden: You can only delete your own stories'));
      return;
    }

    await deleteStory(storyId);
    res.json(success(null));
  } catch (err: any) {
    res.status(500).json(error(500, err.message));
  }
}

export async function polish(req: AuthRequest, res: Response): Promise<void> {
  try {
    const storyId = parseInt(req.params.id, 10);
    const { style, entitlement_type } = req.body;

    if (isNaN(storyId)) {
      res.status(400).json(error(400, 'Invalid story ID'));
      return;
    }

    if (!style) {
      res.status(400).json(error(400, 'style is required'));
      return;
    }

    const entitlementType = entitlement_type || ENTITLEMENT_TYPES.FREE_POLISH;
    if (!isEntitlementType(entitlementType)) {
      res.status(400).json(error(400, 'Invalid entitlement_type'));
      return;
    }

    const story = await getStoryById(storyId);
    if (!story) {
      res.status(404).json(error(404, 'Story not found'));
      return;
    }

    if (story.user_id !== req.user!.userId) {
      res.status(403).json(error(403, 'Forbidden: You can only polish your own stories'));
      return;
    }

    const result = await polishStory(storyId, req.user!.userId, style, entitlementType);
    res.json(success(result));
  } catch (err: any) {
    const code = err.code || 500;
    res.status(code).json(error(code, err.message));
  }
}
