<template>
  <div class="quick-login-page">
    <div class="quick-login-container">
      <h1 class="quick-login-title">快速登录（测试用）</h1>
      <p class="quick-login-subtitle">一键登录，无需输入密码</p>

      <div class="test-accounts">
        <button
          v-for="account in testAccounts"
          :key="account.phone"
          class="test-account-btn"
          @click="quickLogin(account.phone, account.password)"
          :disabled="isLoading"
        >
          <span class="account-icon">👤</span>
          <div class="account-info">
            <span class="account-name">{{ account.name }}</span>
            <span class="account-phone">{{ account.phone }}</span>
          </div>
        </button>
      </div>

      <div class="divider">
        <span>或</span>
      </div>

      <div class="manual-login">
        <input
          v-model="phone"
          type="tel"
          placeholder="手机号"
          class="form-input"
          maxlength="11"
        />
        <input
          v-model="password"
          type="password"
          placeholder="密码"
          class="form-input"
        />
        <button
          class="submit-btn"
          @click="handleLogin"
          :disabled="isLoading"
        >
          <span v-if="isLoading">登录中...</span>
          <span v-else>登录</span>
        </button>
      </div>

      <p v-if="errorMessage" class="error-message">{{ errorMessage }}</p>

      <button class="back-btn" @click="goBack">返回正常登录</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';

const router = useRouter();
const authStore = useAuthStore();

const phone = ref('');
const password = ref('');
const isLoading = ref(false);
const errorMessage = ref('');

const testAccounts = [
  { name: '测试用户', phone: '13800138000', password: '123456' },
  { name: '李老师', phone: '13800138001', password: '123456' },
  { name: '用户1078', phone: '13032531078', password: '123456' },
];

async function quickLogin(testPhone: string, testPassword: string) {
  isLoading.value = true;
  errorMessage.value = '';

  try {
    await authStore.login(testPhone, testPassword);
    router.push('/interviewer-select');
  } catch (error: any) {
    errorMessage.value = error.message || '登录失败';
  } finally {
    isLoading.value = false;
  }
}

async function handleLogin() {
  if (!phone.value || !password.value) {
    errorMessage.value = '请输入手机号和密码';
    return;
  }

  isLoading.value = true;
  errorMessage.value = '';

  try {
    await authStore.login(phone.value, password.value);
    router.push('/interviewer-select');
  } catch (error: any) {
    errorMessage.value = error.message || '登录失败';
  } finally {
    isLoading.value = false;
  }
}

function goBack() {
  router.push('/login');
}
</script>

<style scoped>
.quick-login-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #FEF9F3 0%, #F5E6D3 100%);
  padding: 20px;
}

.quick-login-container {
  width: 100%;
  max-width: 480px;
  background: #FFFFFF;
  border-radius: 12px;
  padding: 48px 40px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
}

.quick-login-title {
  font-family: 'Noto Serif SC', serif;
  font-size: 28px;
  font-weight: 600;
  color: #3D3D3D;
  text-align: center;
  margin: 0 0 8px 0;
}

.quick-login-subtitle {
  font-size: 14px;
  color: #888888;
  text-align: center;
  margin: 0 0 32px 0;
}

/* Test Accounts */
.test-accounts {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 24px;
}

.test-account-btn {
  width: 100%;
  min-height: 72px;
  background: #FFFFFF;
  border: 2px solid #E8E0D5;
  border-radius: 8px;
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px 20px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.test-account-btn:hover:not(:disabled) {
  border-color: #D4663D;
  background: #FFF5F0;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(212, 102, 61, 0.2);
}

.test-account-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.account-icon {
  font-size: 32px;
  line-height: 1;
}

.account-info {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 4px;
  flex: 1;
}

.account-name {
  font-size: 16px;
  font-weight: 600;
  color: #3D3D3D;
}

.account-phone {
  font-size: 14px;
  color: #888888;
}

/* Divider */
.divider {
  display: flex;
  align-items: center;
  margin: 24px 0;
  color: #CCCCCC;
  font-size: 14px;
}

.divider::before,
.divider::after {
  content: '';
  flex: 1;
  height: 1px;
  background: #E8E0D5;
}

.divider span {
  padding: 0 16px;
}

/* Manual Login */
.manual-login {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 16px;
}

.form-input {
  width: 100%;
  height: 48px;
  padding: 0 16px;
  border: 1px solid #E8E0D5;
  border-radius: 4px;
  font-size: 16px;
  color: #3D3D3D;
  outline: none;
  transition: border-color 0.2s;
  box-sizing: border-box;
}

.form-input:focus {
  border-color: #D4663D;
}

.form-input::placeholder {
  color: #CCCCCC;
}

.submit-btn {
  width: 100%;
  height: 48px;
  background: #D4663D;
  color: #FFFFFF;
  border: none;
  border-radius: 4px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.submit-btn:hover:not(:disabled) {
  background: #C55A35;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(212, 102, 61, 0.3);
}

.submit-btn:disabled {
  background: #CCCCCC;
  cursor: not-allowed;
}

.back-btn {
  width: 100%;
  height: 48px;
  background: #F5F5F5;
  color: #3D3D3D;
  border: none;
  border-radius: 4px;
  font-size: 16px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  margin-top: 12px;
}

.back-btn:hover {
  background: #E8E8E8;
}

.error-message {
  color: #D4663D;
  font-size: 14px;
  text-align: center;
  margin: 12px 0;
  line-height: 1.5;
}
</style>
