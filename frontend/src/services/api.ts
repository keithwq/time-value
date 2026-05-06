import { http, type ApiResponse } from '../utils/http';

// 认证相关
export async function login(phone: string, password: string): Promise<ApiResponse<{ token: string; user: any }>> {
  return http.post('/api/auth/login', { phone, password });
}

export async function register(phone: string, password: string, name: string): Promise<ApiResponse<{ token: string; user: any }>> {
  return http.post('/api/auth/register', { phone, password, name });
}

export async function logout(): Promise<ApiResponse> {
  return http.post('/api/auth/logout');
}

// 问卷相关
export async function getQuestionnaire(): Promise<ApiResponse<any>> {
  return http.get('/api/questionnaires/current');
}

export async function getAnswers(): Promise<ApiResponse<any>> {
  return http.get('/api/answers/current');
}

export async function saveAnswers(answers: any): Promise<ApiResponse<any>> {
  return http.post('/api/answers/save', { answers });
}

export async function submitAnswers(answerId: number): Promise<ApiResponse<any>> {
  return http.post('/api/answers/submit', { answer_id: answerId });
}

export async function generateInterviewResponse(data: {
  interviewer_name: string;
  interviewer_style?: string;
  theme_title?: string;
  question: string;
  answer: string;
  has_follow_up?: boolean;
}): Promise<ApiResponse<any>> {
  return http.post('/api/questionnaires/interview-response', data);
}

// 故事相关
export async function generateStory(answerId: number): Promise<ApiResponse<any>> {
  return http.post('/api/stories/generate', { answer_id: answerId });
}

export async function getStory(id: number): Promise<ApiResponse<any>> {
  return http.get(`/api/stories/${id}`);
}

export async function getStories(): Promise<ApiResponse<any[]>> {
  return http.get('/api/stories');
}

export async function updateStory(id: number, data: any): Promise<ApiResponse<any>> {
  return http.put(`/api/stories/${id}`, data);
}

export async function publishStory(id: number): Promise<ApiResponse<any>> {
  return http.post(`/api/stories/${id}/publish`, {});
}

export async function deleteStory(id: number): Promise<ApiResponse> {
  return http.delete(`/api/stories/${id}`);
}

export async function polishStory(
  id: number,
  style: string,
  entitlementType: 'free_polish' | 'theme_expansion' | 'memoir_expansion' = 'free_polish'
): Promise<ApiResponse<any>> {
  return http.post(`/api/stories/${id}/polish`, {
    style,
    entitlement_type: entitlementType,
  });
}

// 故事片段相关
export async function generateStoryFragment(answerId: number, themeId: string): Promise<ApiResponse<any>> {
  return http.post('/api/stories/fragments', { answer_id: answerId, theme_id: themeId });
}

export async function generateStagePreview(items: Array<{ title: string; text: string }>, interviewerName: string): Promise<ApiResponse<any>> {
  return http.post('/api/stories/stage-preview', {
    items,
    interviewer_name: interviewerName,
  });
}

// 补充相关
export async function createSupplement(data: any): Promise<ApiResponse<any>> {
  return http.post('/api/supplements', data);
}

export async function getSupplements(storyId: number): Promise<ApiResponse<any[]>> {
  return http.get(`/api/stories/${storyId}/supplements`);
}

export async function approveSupplement(id: number): Promise<ApiResponse<any>> {
  return http.post(`/api/supplements/${id}/approve`, {});
}

export async function rejectSupplement(id: number): Promise<ApiResponse<any>> {
  return http.post(`/api/supplements/${id}/reject`, {});
}

export async function deleteSupplement(id: number): Promise<ApiResponse> {
  return http.delete(`/api/supplements/${id}`);
}

// 分享相关
export async function createShare(storyId: number, data: any): Promise<ApiResponse<any>> {
  return http.post('/api/shares', { story_id: storyId, ...data });
}

export async function getShareContent(token: string): Promise<ApiResponse<any>> {
  return http.get(`/api/shares/${token}`);
}

// 用户相关
export async function getProfile(): Promise<ApiResponse<any>> {
  return http.get('/api/users/profile');
}

export async function getEntitlements(): Promise<ApiResponse<any>> {
  return http.get('/api/users/entitlements');
}

export async function updateProfile(data: any): Promise<ApiResponse<any>> {
  return http.put('/api/users/profile', data);
}

export async function changePassword(oldPassword: string, newPassword: string): Promise<ApiResponse> {
  return http.post('/api/users/change-password', { oldPassword, newPassword });
}

export async function createOrder(productCode: string, storyId: number): Promise<ApiResponse<any>> {
  return http.post('/api/orders', {
    product_code: productCode,
    story_id: storyId,
  });
}

export async function getOrder(id: number): Promise<ApiResponse<any>> {
  return http.get(`/api/orders/${id}`);
}

export async function markOrderPaid(id: number): Promise<ApiResponse<any>> {
  return http.post(`/api/orders/${id}/mark-paid`, {});
}

// 通用 POST/GET 方法（用于临时调用）
export const post = http.post.bind(http);
export const get = http.get.bind(http);
export const put = http.put.bind(http);
export const del = http.delete.bind(http);
