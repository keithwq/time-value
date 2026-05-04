import { getShareByToken, createShare, Share } from '../models/share';
import { getStoryById, Story } from '../models/story';
import { getSupplementsByStory, Supplement } from '../models/supplement';
import crypto from 'crypto';

export interface ShareContentResult {
  story: Story;
  supplements: Supplement[];
  shareType: string;
}

export function generateShareToken(): string {
  return crypto.randomBytes(32).toString('hex');
}

export async function getShareContent(token: string): Promise<ShareContentResult> {
  const share = await getShareByToken(token);
  if (!share) {
    const err = new Error('Share not found or expired');
    (err as any).code = 404;
    throw err;
  }

  const story = await getStoryById(share.story_id);
  if (!story) {
    const err = new Error('Story not found');
    (err as any).code = 404;
    throw err;
  }

  const { items } = await getSupplementsByStory(share.story_id, 'approved');

  return {
    story,
    supplements: items,
    shareType: share.share_type,
  };
}

export async function createShareLink(
  storyId: number,
  shareType: string,
  expiresIn: number,
  createdBy: number
): Promise<Share> {
  const story = await getStoryById(storyId);
  if (!story) {
    const err = new Error('Story not found');
    (err as any).code = 404;
    throw err;
  }

  return createShare(storyId, shareType, expiresIn, createdBy);
}
