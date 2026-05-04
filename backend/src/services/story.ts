import { updateStory, getStoryById } from '../models/story';
import { generateText, polishText } from './ai';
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

export async function generateStory(answerId: number): Promise<GenerateStoryResult> {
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

    const prompt = JSON.stringify(answer.answers);
    const content = await generateText(prompt);

    const name = answer.answers.q1 || '传承人';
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

export async function polishStory(storyId: number, style: string): Promise<PolishStoryResult> {
  const story = await getStoryById(storyId);
  if (!story) {
    const err = new Error('Story not found');
    (err as any).code = 404;
    throw err;
  }

  const polishedContent = await polishText(story.content, style);

  await updateStory(storyId, { content: polishedContent });

  return {
    content: polishedContent,
  };
}
