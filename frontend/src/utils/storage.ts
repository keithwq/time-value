const TOKEN_KEY = 'token';
const USER_KEY = 'user';
const DRAFT_ANSWERS_KEY = 'draft_answers';
const DRAFT_STORY_KEY = 'draft_story';

export function setStorage(key: string, value: any): void {
  try {
    const serialized = JSON.stringify(value);
    localStorage.setItem(key, serialized);
  } catch (error) {
    console.error(`Failed to set storage for key ${key}:`, error);
  }
}

export function getStorage<T = any>(key: string): T | null {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : null;
  } catch (error) {
    console.error(`Failed to get storage for key ${key}:`, error);
    return null;
  }
}

export function removeStorage(key: string): void {
  try {
    localStorage.removeItem(key);
  } catch (error) {
    console.error(`Failed to remove storage for key ${key}:`, error);
  }
}

export function clearStorage(): void {
  try {
    localStorage.clear();
  } catch (error) {
    console.error('Failed to clear storage:', error);
  }
}

export function setToken(token: string): void {
  // Token 是字符串，直接存储，不需要 JSON.stringify
  try {
    localStorage.setItem(TOKEN_KEY, token);
  } catch (error) {
    console.error(`Failed to set token:`, error);
  }
}

export function getToken(): string | null {
  // Token 是字符串，直接读取，不需要 JSON.parse
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch (error) {
    console.error(`Failed to get token:`, error);
    return null;
  }
}

export function clearToken(): void {
  removeStorage(TOKEN_KEY);
}

export function setUser(user: any): void {
  setStorage(USER_KEY, user);
}

export function getUser(): any {
  return getStorage(USER_KEY);
}

export function clearUser(): void {
  removeStorage(USER_KEY);
}

export function setDraftAnswers(answers: any): void {
  setStorage(DRAFT_ANSWERS_KEY, answers);
}

export function getDraftAnswers(): any {
  return getStorage(DRAFT_ANSWERS_KEY);
}

export function clearDraftAnswers(): void {
  removeStorage(DRAFT_ANSWERS_KEY);
}

export function setDraftStory(story: any): void {
  setStorage(DRAFT_STORY_KEY, story);
}

export function getDraftStory(): any {
  return getStorage(DRAFT_STORY_KEY);
}

export function clearDraftStory(): void {
  removeStorage(DRAFT_STORY_KEY);
}

export const STORAGE_KEYS = {
  TOKEN_KEY,
  USER_KEY,
  DRAFT_ANSWERS_KEY,
  DRAFT_STORY_KEY,
};
