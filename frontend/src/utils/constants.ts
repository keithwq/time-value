export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000';
export const REQUEST_TIMEOUT = 30000;

export const STORAGE_KEYS = {
  TOKEN: 'token',
  USER: 'user',
  DRAFT_ANSWERS: 'draft_answers',
  DRAFT_STORY: 'draft_story',
};

export const STORY_STATUS = {
  DRAFT: 'draft',
  PUBLISHED: 'published',
  ARCHIVED: 'archived',
} as const;

export const SUPPLEMENT_STATUS = {
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected',
} as const;

export const ANSWER_MODE = {
  SINGLE: 'single',
  MULTI: 'multi',
  TEXT: 'text',
  HYBRID: 'hybrid',
} as const;

export const QUESTION_MODE = {
  DIG_DEEPER: 'dig_deeper',
  EXTEND_TOPIC: 'extend_topic',
  SWITCH_TOPIC: 'switch_topic',
  GENERATED: 'generated',
} as const;

export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  INTERNAL_SERVER_ERROR: 500,
} as const;

export const ERROR_MESSAGES = {
  NETWORK_ERROR: '网络连接失败，请检查网络设置',
  TIMEOUT: '请求超时，请重试',
  UNAUTHORIZED: '未授权，请重新登录',
  FORBIDDEN: '无权限访问',
  NOT_FOUND: '资源不存在',
  SERVER_ERROR: '服务器错误，请稍后重试',
  VALIDATION_ERROR: '输入数据验证失败',
} as const;

export const PAGINATION = {
  DEFAULT_PAGE_SIZE: 20,
  MAX_PAGE_SIZE: 100,
} as const;
