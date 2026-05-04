import { defineStore } from 'pinia';
import { ref } from 'vue';
import * as api from '@/services/api';

export const useSupplementStore = defineStore('supplement', () => {
  const isLoading = ref(false);
  const error = ref<string | null>(null);

  function setError(message: string | null) {
    error.value = message;
  }

  async function fetchSupplements(storyId: number): Promise<any[]> {
    isLoading.value = true;
    error.value = null;

    try {
      const result = await api.getSupplements(storyId);

      if (!result.success) {
        throw new Error(result.error || '获取补充列表失败');
      }

      return result.data || [];
    } catch (err: any) {
      error.value = err.message || '获取补充列表失败';
      throw err;
    } finally {
      isLoading.value = false;
    }
  }

  async function createSupplement(data: any) {
    isLoading.value = true;
    error.value = null;

    try {
      const result = await api.createSupplement(data);

      if (!result.success) {
        throw new Error(result.error || '创建补充失败');
      }

      return result.data;
    } catch (err: any) {
      error.value = err.message || '创建补充失败';
      throw err;
    } finally {
      isLoading.value = false;
    }
  }

  async function deleteSupplement(id: number) {
    isLoading.value = true;
    error.value = null;

    try {
      const result = await api.deleteSupplement(id);

      if (!result.success) {
        throw new Error(result.error || '删除补充失败');
      }

      return result.data;
    } catch (err: any) {
      error.value = err.message || '删除补充失败';
      throw err;
    } finally {
      isLoading.value = false;
    }
  }

  return {
    isLoading,
    error,
    fetchSupplements,
    createSupplement,
    deleteSupplement,
    setError,
  };
});
