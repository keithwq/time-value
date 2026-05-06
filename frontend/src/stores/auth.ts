import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import * as api from '@/services/api';
import { setToken, getToken, clearToken, setUser, getUser, clearUser } from '@/utils/storage';
import { http } from '@/utils/http';

interface User {
  id: number;
  phone: string;
  name: string;
  age?: number;
  gender?: string;
  created_at: string;
}

interface AuthPayload {
  token: string;
  user: User;
}

export const useAuthStore = defineStore('auth', () => {
  const token = ref<string | null>(getToken());
  const user = ref<User | null>(getUser());
  const isLoading = ref(false);
  const error = ref<string | null>(null);

  const isAuthenticated = computed(() => !!token.value);
  const currentUser = computed(() => user.value);

  function setError(message: string | null) {
    error.value = message;
  }

  async function register(phone: string, password: string, name: string) {
    isLoading.value = true;
    error.value = null;

    try {
      const result = await api.register(phone, password, name);

      if (!result.success) {
        throw new Error(result.error || '注册失败');
      }

      const payload = result.data as AuthPayload | undefined;
      if (!payload) {
        throw new Error('娉ㄥ唽鍝嶅簲缂哄皯鐢ㄦ埛淇℃伅');
      }

      const { token: newToken, user: newUser } = payload;

      token.value = newToken;
      user.value = newUser;

      setToken(newToken);
      setUser(newUser);
      http.setAuthToken(newToken);

      return result.data;
    } catch (err: any) {
      const message = err.message || '注册失败，请重试';
      error.value = message;
      throw err;
    } finally {
      isLoading.value = false;
    }
  }

  async function login(phone: string, password: string) {
    isLoading.value = true;
    error.value = null;

    try {
      const result = await api.login(phone, password);

      if (!result.success) {
        throw new Error(result.error || '登录失败');
      }

      const payload = result.data as AuthPayload | undefined;
      if (!payload) {
        throw new Error('鐧诲綍鍝嶅簲缂哄皯鐢ㄦ埛淇℃伅');
      }

      const { token: newToken, user: newUser } = payload;

      token.value = newToken;
      user.value = newUser;

      setToken(newToken);
      setUser(newUser);
      http.setAuthToken(newToken);

      return result.data;
    } catch (err: any) {
      const message = err.message || '登录失败，请重试';
      error.value = message;
      throw err;
    } finally {
      isLoading.value = false;
    }
  }

  async function logout() {
    isLoading.value = true;
    error.value = null;

    try {
      await api.logout();
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      token.value = null;
      user.value = null;
      clearToken();
      clearUser();
      http.removeAuthToken();
      isLoading.value = false;
    }
  }

  function setAuthToken(newToken: string) {
    token.value = newToken;
    setToken(newToken);
    http.setAuthToken(newToken);
  }

  function clearAuth() {
    token.value = null;
    user.value = null;
    clearToken();
    clearUser();
    http.removeAuthToken();
  }

  // 初始化时恢复认证状态
  function restoreAuth() {
    const savedToken = getToken();
    const savedUser = getUser();

    if (savedToken) {
      token.value = savedToken;
      http.setAuthToken(savedToken);
    }

    if (savedUser) {
      user.value = savedUser;
    }
  }

  // 应用启动时初始化认证状态
  function initializeAuth() {
    restoreAuth();
  }

  return {
    token,
    user,
    isLoading,
    error,
    isAuthenticated,
    currentUser,
    register,
    login,
    logout,
    setAuthToken,
    clearAuth,
    restoreAuth,
    initializeAuth,
    setError,
  };
});
