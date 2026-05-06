import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import * as api from '@/services/api';
import { getDraftStory, setDraftStory, clearDraftStory } from '@/utils/storage';

interface Story {
  id: number;
  userId: number;
  title: string;
  content: string;
  tags?: string[];
  status: 'draft' | 'published' | 'archived';
  createdAt: string;
  updatedAt: string;
}

export const useStoryStore = defineStore('story', () => {
  const stories = ref<Story[]>([]);
  const currentStory = ref<Story | null>(null);
  const isLoading = ref(false);
  const error = ref<string | null>(null);
  const generatingProgress = ref(0);

  const isGenerating = computed(() => generatingProgress.value > 0 && generatingProgress.value < 100);

  function setError(message: string | null) {
    error.value = message;
  }

  function normalizeStory(data: any): Story {
    const now = new Date().toISOString();
    const title = typeof data.title === 'string' && !data.title.includes('[object Object]')
      ? data.title
      : '手艺人的故事';
    return {
      ...data,
      id: data.id ?? data.storyId,
      title,
      userId: data.userId ?? data.user_id,
      createdAt: data.createdAt ?? data.created_at ?? now,
      updatedAt: data.updatedAt ?? data.updated_at ?? now,
    };
  }

  async function fetchStories() {
    isLoading.value = true;
    error.value = null;

    try {
      const result = await api.getStories();

      if (!result.success) {
        throw new Error(result.error || '获取故事列表失败');
      }

      stories.value = result.data || [];
      return stories.value;
    } catch (err: any) {
      if (err.message?.includes('404') || err.message?.includes('Cannot GET /api/stories')) {
        stories.value = [];
        return stories.value;
      }
      error.value = err.message || '获取故事列表失败';
      throw err;
    } finally {
      isLoading.value = false;
    }
  }

  async function fetchStory(id: number) {
    isLoading.value = true;
    error.value = null;

    try {
      const result = await api.getStory(id);

      if (!result.success) {
        throw new Error(result.error || '获取故事失败');
      }

      const story = normalizeStory(result.data);

      currentStory.value = story;
      return story;
    } catch (err: any) {
      error.value = err.message || '获取故事失败';
      throw err;
    } finally {
      isLoading.value = false;
    }
  }

  async function generateStory(answerId: number) {
    isLoading.value = true;
    error.value = null;
    generatingProgress.value = 10;

    try {
      const result = await api.generateStory(answerId);

      if (!result.success) {
        throw new Error(result.error || '生成故事失败');
      }

      const generatedStory = normalizeStory(result.data);

      currentStory.value = generatedStory;
      generatingProgress.value = 100;

      // 添加到列表
      if (!stories.value.find(s => s.id === result.data.id)) {
        stories.value.unshift(generatedStory);
      }

      return generatedStory;
    } catch (err: any) {
      error.value = err.message || '生成故事失败';
      generatingProgress.value = 0;
      throw err;
    } finally {
      isLoading.value = false;
    }
  }

  async function updateStory(id: number, data: Partial<Story>) {
    isLoading.value = true;
    error.value = null;

    try {
      const result = await api.updateStory(id, data);

      if (!result.success) {
        throw new Error(result.error || '更新故事失败');
      }

      currentStory.value = result.data;

      // 更新列表中的故事
      const index = stories.value.findIndex(s => s.id === id);
      if (index !== -1) {
        stories.value[index] = result.data;
      }

      setDraftStory(null);
      return result.data;
    } catch (err: any) {
      error.value = err.message || '更新故事失败';
      throw err;
    } finally {
      isLoading.value = false;
    }
  }

  async function publishStory(id: number) {
    isLoading.value = true;
    error.value = null;

    try {
      const result = await api.publishStory(id);

      if (!result.success) {
        throw new Error(result.error || '发布故事失败');
      }

      currentStory.value = result.data;

      // 更新列表中的故事
      const index = stories.value.findIndex(s => s.id === id);
      if (index !== -1) {
        stories.value[index] = result.data;
      }

      return result.data;
    } catch (err: any) {
      error.value = err.message || '发布故事失败';
      throw err;
    } finally {
      isLoading.value = false;
    }
  }

  async function deleteStory(id: number) {
    isLoading.value = true;
    error.value = null;

    try {
      const result = await api.deleteStory(id);

      if (!result.success) {
        throw new Error(result.error || '删除故事失败');
      }

      // 从列表中移除
      stories.value = stories.value.filter(s => s.id !== id);

      if (currentStory.value?.id === id) {
        currentStory.value = null;
      }

      return result;
    } catch (err: any) {
      error.value = err.message || '删除故事失败';
      throw err;
    } finally {
      isLoading.value = false;
    }
  }

  async function polishStory(id: number, style: string) {
    isLoading.value = true;
    error.value = null;

    try {
      const result = await api.polishStory(id, style);

      if (!result.success) {
        throw new Error(result.error || '润色故事失败');
      }

      currentStory.value = result.data;

      // 更新列表中的故事
      const index = stories.value.findIndex(s => s.id === id);
      if (index !== -1) {
        stories.value[index] = result.data;
      }

      return result.data;
    } catch (err: any) {
      error.value = err.message || '润色故事失败';
      throw err;
    } finally {
      isLoading.value = false;
    }
  }

  async function polishStoryWithEntitlement(
    id: number,
    style: string,
    entitlementType: 'free_polish' | 'theme_expansion' | 'memoir_expansion'
  ) {
    isLoading.value = true;
    error.value = null;

    try {
      const result = await api.polishStoryWithEntitlement(id, style, entitlementType);

      if (!result.success) {
        throw new Error(result.error || '处理故事失败');
      }

      const updatedStory = currentStory.value
        ? normalizeStory({
          ...currentStory.value,
          content: result.data?.content ?? currentStory.value.content,
          updated_at: new Date().toISOString(),
        })
        : null;

      if (updatedStory) {
        currentStory.value = updatedStory;
        const index = stories.value.findIndex(s => s.id === id);
        if (index !== -1) {
          stories.value[index] = updatedStory;
        }
      }

      return result.data;
    } catch (err: any) {
      error.value = err.message || '处理故事失败';
      throw err;
    } finally {
      isLoading.value = false;
    }
  }

  async function createShareLink(storyId: number, shareType: string = 'view', expiresIn: number = 30) {
    isLoading.value = true;
    error.value = null;

    try {
      const result = await api.createShare(storyId, {
        share_type: shareType,
        expires_in: expiresIn,
      });

      if (!result.success) {
        throw new Error(result.error || '创建分享链接失败');
      }

      return result.data;
    } catch (err: any) {
      error.value = err.message || '创建分享链接失败';
      throw err;
    } finally {
      isLoading.value = false;
    }
  }

  async function getSharedStory(token: string) {
    isLoading.value = true;
    error.value = null;

    try {
      const result = await api.getShareContent(token);

      if (!result.success) {
        throw new Error(result.error || '获取分享内容失败');
      }

      return result.data;
    } catch (err: any) {
      error.value = err.message || '获取分享内容失败';
      throw err;
    } finally {
      isLoading.value = false;
    }
  }

  function saveDraft(story: Partial<Story>) {
    setDraftStory(story);
  }

  function loadDraft() {
    const draft = getDraftStory();
    if (draft) {
      currentStory.value = draft as Story;
    }
  }

  function clearDraft() {
    clearDraftStory();
  }

  function reset() {
    stories.value = [];
    currentStory.value = null;
    generatingProgress.value = 0;
    error.value = null;
    clearDraft();
  }

  return {
    stories,
    currentStory,
    isLoading,
    error,
    generatingProgress,
    isGenerating,
    fetchStories,
    fetchStory,
    generateStory,
    updateStory,
    publishStory,
    deleteStory,
    polishStory,
    polishStoryWithEntitlement,
    createShareLink,
    getSharedStory,
    saveDraft,
    loadDraft,
    clearDraft,
    reset,
    setError,
  };
});
