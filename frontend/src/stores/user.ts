import { defineStore } from 'pinia';
import { ref } from 'vue';
import * as api from '@/services/api';

interface UserProfile {
  id: number;
  phone: string;
  name: string;
  email?: string;
  age?: number;
  gender?: string;
  createdAt: string;
  updatedAt: string;
}

interface EntitlementSummary {
  free_generation: {
    available: boolean;
  };
  free_polish: {
    available: boolean;
    used: boolean;
    max_story_chars: number;
  };
  paid_entitlements: Array<{
    product_code: 'theme_expansion' | 'memoir_expansion';
    story_id: number;
    status: 'active' | 'consumed';
  }>;
}

export const useUserStore = defineStore('user', () => {
  const profile = ref<UserProfile | null>(null);
  const entitlements = ref<EntitlementSummary | null>(null);
  const isLoading = ref(false);
  const error = ref<string | null>(null);

  function setError(message: string | null) {
    error.value = message;
  }

  async function fetchProfile() {
    isLoading.value = true;
    error.value = null;

    try {
      const result = await api.getProfile();

      if (!result.success) {
        throw new Error(result.error || '获取用户信息失败');
      }

      profile.value = result.data;
      return result.data;
    } catch (err: any) {
      error.value = err.message || '获取用户信息失败';
      throw err;
    } finally {
      isLoading.value = false;
    }
  }

  async function updateProfile(data: Partial<UserProfile>) {
    isLoading.value = true;
    error.value = null;

    try {
      const result = await api.updateProfile(data);

      if (!result.success) {
        throw new Error(result.error || '更新用户信息失败');
      }

      profile.value = result.data;
      return result.data;
    } catch (err: any) {
      error.value = err.message || '更新用户信息失败';
      throw err;
    } finally {
      isLoading.value = false;
    }
  }

  async function fetchEntitlements() {
    isLoading.value = true;
    error.value = null;

    try {
      const result = await api.getEntitlements();

      if (!result.success) {
        throw new Error(result.error || '获取权益信息失败');
      }

      entitlements.value = result.data as EntitlementSummary;
      return entitlements.value;
    } catch (err: any) {
      error.value = err.message || '获取权益信息失败';
      throw err;
    } finally {
      isLoading.value = false;
    }
  }

  async function changePassword(oldPassword: string, newPassword: string) {
    isLoading.value = true;
    error.value = null;

    try {
      const result = await api.changePassword(oldPassword, newPassword);

      if (!result.success) {
        throw new Error(result.error || '修改密码失败');
      }

      return result;
    } catch (err: any) {
      error.value = err.message || '修改密码失败';
      throw err;
    } finally {
      isLoading.value = false;
    }
  }

  function clearProfile() {
    profile.value = null;
    entitlements.value = null;
    error.value = null;
  }

  return {
    profile,
    entitlements,
    isLoading,
    error,
    fetchProfile,
    fetchEntitlements,
    updateProfile,
    changePassword,
    clearProfile,
    setError,
  };
});
