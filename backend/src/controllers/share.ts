import { Response } from 'express';
import { createShareLink, getShareContent } from '../services/share';
import { deleteShare, getShareById } from '../models/share';
import { getStoryById } from '../models/story';
import { success, error } from '../utils/response';
import { AuthRequest } from '../middleware/auth';
import { Request } from 'express';

export async function create(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { story_id, share_type, expires_in = 30 } = req.body;
    const userId = req.user!.userId;

    if (!story_id || !share_type) {
      res.status(400).json(error(400, 'Missing required fields'));
      return;
    }

    if (!['view', 'edit'].includes(share_type)) {
      res.status(400).json(error(400, 'Invalid share_type'));
      return;
    }

    if (expires_in < 1 || expires_in > 365) {
      res.status(400).json(error(400, 'expires_in must be between 1 and 365 days'));
      return;
    }

    const story = await getStoryById(story_id);
    if (!story) {
      res.status(404).json(error(404, 'Story not found'));
      return;
    }

    if (story.user_id !== userId) {
      res.status(403).json(error(403, 'Forbidden: You can only share your own stories'));
      return;
    }

    const share = await createShareLink(story_id, share_type, expires_in, userId);
    const shareUrl = `${req.protocol}://${req.get('host')}/api/shares/${share.share_token}`;

    res.json(success({
      id: share.id,
      share_token: share.share_token,
      share_url: shareUrl,
      expires_at: share.expires_at,
    }));
  } catch (err: any) {
    const code = err.code || 500;
    res.status(code).json(error(code, err.message));
  }
}

export async function getContent(req: Request, res: Response): Promise<void> {
  try {
    const { token } = req.params;

    if (!token) {
      res.status(400).json(error(400, 'Token is required'));
      return;
    }

    const result = await getShareContent(token);
    res.json(success(result));
  } catch (err: any) {
    const code = err.code || 500;
    res.status(code).json(error(code, err.message));
  }
}

export async function deleteShareController(req: AuthRequest, res: Response): Promise<void> {
  try {
    const shareId = parseInt(req.params.id, 10);

    if (isNaN(shareId)) {
      res.status(400).json(error(400, 'Invalid share ID'));
      return;
    }

    const share = await getShareById(shareId);
    if (!share) {
      res.status(404).json(error(404, 'Share not found'));
      return;
    }

    if (share.created_by !== req.user!.userId) {
      res.status(403).json(error(403, 'Forbidden: You can only delete your own share links'));
      return;
    }

    await deleteShare(shareId);
    res.json(success(null));
  } catch (err: any) {
    res.status(500).json(error(500, err.message));
  }
}
