import { Server } from 'http';
import app from '../src/app';
import { createUser, deleteUser } from '../src/models/user';
import { createStory } from '../src/models/story';
import { hashPassword } from '../src/utils/crypto';
import { generateToken } from '../src/utils/jwt';
import { closePool } from '../src/utils/db';

describe('Story access control', () => {
  let server: Server | null = null;
  const baseUrl = 'http://127.0.0.1:5101';
  let ownerId = 0;
  let otherUserId = 0;
  let storyId = 0;
  let ownerToken = '';
  let otherToken = '';

  beforeAll(async () => {
    server = app.listen(5101);
    const passwordHash = await hashPassword('test123456');
    const owner = await createUser(`15${Date.now().toString().slice(-9)}`, passwordHash, '故事主人');
    const other = await createUser(`16${Date.now().toString().slice(-9)}`, passwordHash, '旁观用户');

    ownerId = owner.id;
    otherUserId = other.id;
    ownerToken = generateToken(ownerId);
    otherToken = generateToken(otherUserId);

    const story = await createStory(ownerId, '我的故事', '这是一段仅自己可见的草稿内容。', true);
    storyId = story.id;
  });

  afterAll(async () => {
    if (server) {
      await new Promise<void>(resolve => server!.close(() => resolve()));
    }
    if (otherUserId) {
      await deleteUser(otherUserId);
    }
    if (ownerId) {
      await deleteUser(ownerId);
    }
    await closePool();
  });

  it('allows the owner to read the story detail', async () => {
    const response = await fetch(`${baseUrl}/api/stories/${storyId}`, {
      headers: {
        Authorization: `Bearer ${ownerToken}`,
      },
    });

    expect(response.status).toBe(200);
    const body = await response.json() as any;
    expect(body.data.id).toBe(storyId);
    expect(body.data.content).toContain('草稿内容');
  });

  it('forbids other users from reading the story detail', async () => {
    const response = await fetch(`${baseUrl}/api/stories/${storyId}`, {
      headers: {
        Authorization: `Bearer ${otherToken}`,
      },
    });

    expect(response.status).toBe(403);
    const body = await response.json() as any;
    expect(body.message).toContain('view your own stories');
  });

  it('returns 404 for a missing story', async () => {
    const response = await fetch(`${baseUrl}/api/stories/999999`, {
      headers: {
        Authorization: `Bearer ${ownerToken}`,
      },
    });

    expect(response.status).toBe(404);
  });
});
