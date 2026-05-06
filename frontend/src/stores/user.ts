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

export const useUserStore = defineStore('user', () => {
  const profile = ref<UserProfile | null>(null);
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
    error.value = null;
  }

  return {
    profile,
    isLoading,
    error,
    fetchProfile,
    updateProfile,
    changePassword,
    clearProfile,
    setError,
  };
});
