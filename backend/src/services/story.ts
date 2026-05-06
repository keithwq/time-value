import { getStoryById } from '../models/story';
import { createFreeBenefitUsage } from '../models/userFreeBenefit';
import { consumeUserPurchase } from '../models/userPurchase';
import { ENTITLEMENT_TYPES, EntitlementType, FREE_POLISH_BENEFIT_CODE } from '../config/monetization';
import { assertStoryEntitlement } from './entitlement';
import { expandText, generateText, polishText } from './ai';
import { transaction } from '../utils/db';
import { PoolClient } from 'pg';

export interface GenerateStoryResult {
  storyId: number;
  content: string;
  title: string;
}

export interface PolishStoryResult {
  content: string;
}

export async function generateStory(answerId: number, userId: number): Promise<GenerateStoryResult> {
  return transaction(async (client: PoolClient) => {
    const answerResult = await client.query(
      'SELECT * FROM answers WHERE id = $1 FOR UPDATE',
      [answerId]
    );
    const answer = answerResult.rows[0];

    if (!answer) {
      const err = new Error('Answer not found');
      (err as any).code = 404;
      throw err;
    }

    if (answer.status !== 'submitted') {
      const err = new Error('Answer must be submitted before generating story');
      (err as any).code = 400;
      throw err;
    }

    if (answer.user_id !== userId) {
      const err = new Error('Forbidden: You can only generate your own story');
      (err as any).code = 403;
      throw err;
    }

    const prompt = JSON.stringify(answer.answers);
    const content = await generateText(prompt);

    const name = extractDisplayName(answer.answers) || '传承人';
    const title = `${name}的故事`;

    const storyResult = await client.query(
      `INSERT INTO stories (user_id, title, content, ai_generated, status, version)
       VALUES ($1, $2, $3, $4, 'draft', 1)
       RETURNING *`,
      [answer.user_id, title, content, true]
    );
    const story = storyResult.rows[0];

    return {
      storyId: story.id,
      content: story.content,
      title: story.title || title,
    };
  });
}

function extractDisplayName(answers: Record<string, any>): string | null {
  const directCandidates = [
    answers?.t1?.customValue,
    answers?.t1?.textDetail,
    answers?.t1_full_name?.customValue,
    answers?.t1_full_name?.textDetail,
    answers?.t1_common_name?.customValue,
    answers?.t1_common_name?.textDetail,
    answers?.q1,
  ];

  for (const candidate of directCandidates) {
    if (typeof candidate === 'string' && candidate.trim()) {
      return candidate.trim().slice(0, 20);
    }
  }

  return extractNestedDisplayName(answers?.t1?.nestedAnswers) || null;
}

function extractNestedDisplayName(nestedAnswers: unknown): string | null {
  if (!nestedAnswers || typeof nestedAnswers !== 'object') {
    return null;
  }

  for (const value of Object.values(nestedAnswers as Record<string, any>)) {
    if (!value || typeof value !== 'object') {
      continue;
    }

    const fields = [value.customValue, value.textDetail];
    for (const field of fields) {
      if (typeof field === 'string' && field.trim()) {
        return field.trim().slice(0, 20);
      }
    }

    const deeper = extractNestedDisplayName(value.nestedAnswers || value.children);
    if (deeper) {
      return deeper;
    }
  }

  return null;
}

export async function polishStory(
  storyId: number,
  userId: number,
  style: string,
  entitlementType: EntitlementType
): Promise<PolishStoryResult> {
  const story = await getStoryById(storyId);
  if (!story) {
    const err = new Error('Story not found');
    (err as any).code = 404;
    throw err;
  }

  const access = await assertStoryEntitlement(userId, storyId, entitlementType);
  const rewrittenContent =
    entitlementType === ENTITLEMENT_TYPES.FREE_POLISH
      ? await polishText(story.content, style)
      : await expandText(
        story.content,
        entitlementType === ENTITLEMENT_TYPES.THEME_EXPANSION
          ? ENTITLEMENT_TYPES.THEME_EXPANSION
          : ENTITLEMENT_TYPES.MEMOIR_EXPANSION,
        style
      );

  await transaction(async (client: PoolClient) => {
    await client.query(
      `UPDATE stories
       SET content = $1,
           version = version + 1,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $2`,
      [rewrittenContent, storyId]
    );

    if (entitlementType === ENTITLEMENT_TYPES.FREE_POLISH) {
      await createFreeBenefitUsage(client, userId, FREE_POLISH_BENEFIT_CODE, storyId);
      return;
    }

    if (access.purchaseId) {
      await consumeUserPurchase(client, access.purchaseId);
    }
  });

  return {
    content: rewrittenContent,
  };
}
