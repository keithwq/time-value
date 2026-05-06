<template>
  <div class="login-page">
    <div class="login-container">
      <h1 class="login-title">时光价值</h1>
      <p class="login-subtitle">记录传承人的故事</p>

      <div class="action-buttons">
        <button class="action-btn login-btn" @click="showLoginForm = true" v-if="!showLoginForm && !showRegisterForm">
          <span class="btn-icon">📝</span>
          <span class="btn-text">登录</span>
          <span class="btn-desc">我是老用户</span>
        </button>

        <button class="action-btn register-btn" @click="showRegisterForm = true" v-if="!showLoginForm && !showRegisterForm">
          <span class="btn-icon">✨</span>
          <span class="btn-text">注册</span>
          <span class="btn-desc">我是新用户</span>
        </button>

        <button class="action-btn quick-login-btn" @click="goToQuickLogin" v-if="!showLoginForm && !showRegisterForm">
          <span class="btn-icon">⚡</span>
          <span class="btn-text">快速登录</span>
          <span class="btn-desc">测试专用</span>
        </button>
      </div>

      <!-- 登录表单 -->
      <div v-if="showLoginForm" class="form-container">
        <h2 class="form-title">登录</h2>
        <input v-model="phone" type="tel" placeholder="手机号" class="form-input" maxlength="11" />
        <input v-model="password" type="password" placeholder="密码" class="form-input" />
        <button class="submit-btn" @click="handleLogin" :disabled="isLoading">
          <span v-if="isLoading">登录中...</span>
          <span v-else>登录</span>
        </button>
        <button class="back-btn" @click="resetForm">返回</button>
        <p v-if="errorMessage" class="error-message">{{ errorMessage }}</p>
      </div>

      <!-- 注册表单 -->
      <div v-if="showRegisterForm" class="form-container">
        <h2 class="form-title">注册</h2>
        <input v-model="phone" type="tel" placeholder="手机号" class="form-input" maxlength="11" />
        <input v-model="password" type="password" placeholder="密码（至少6位）" class="form-input" />
        <input v-model="name" type="text" placeholder="姓名" class="form-input" />
        <button class="submit-btn" @click="handleRegister" :disabled="isLoading">
          <span v-if="isLoading">注册中...</span>
          <span v-else>注册</span>
        </button>
        <button class="back-btn" @click="resetForm">返回</button>
        <p v-if="errorMessage" class="error-message">{{ errorMessage }}</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';

const router = useRouter();
const authStore = useAuthStore();

const showLoginForm = ref(false);
const showRegisterForm = ref(false);
const phone = ref('');
const password = ref('');
const name = ref('');
const isLoading = ref(false);
const errorMessage = ref('');

function resetForm() {
  showLoginForm.value = false;
  showRegisterForm.value = false;
  phone.value = '';
  password.value = '';
  name.value = '';
  errorMessage.value = '';
}

function goToQuickLogin() {
  router.push('/quick-login');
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
    // 登录成功 → 进入采访人选择页
    router.push('/interviewer-select');
  } catch (error: any) {
    if (error.message?.includes('not found') || error.message?.includes('不存在')) {
      errorMessage.value = '用户不存在，请先注册';
    } else {
      errorMessage.value = error.message || '登录失败';
    }
  } finally {
    isLoading.value = false;
  }
}

async function handleRegister() {
  if (!phone.value || !password.value || !name.value) {
    errorMessage.value = '请填写完整信息';
    return;
  }

  if (password.value.length < 6) {
    errorMessage.value = '密码至少6位';
    return;
  }

  isLoading.value = true;
  errorMessage.value = '';

  try {
    await authStore.register(phone.value, password.value, name.value);
    // 注册成功 → 进入选择采访者页面（新用户开始）
    router.push('/interviewer-select');
  } catch (error: any) {
    if (error.message?.includes('already') || error.message?.includes('已注册')) {
      errorMessage.value = '手机号已注册，请直接登录';
    } else {
      errorMessage.value = error.message || '注册失败';
    }
  } finally {
    isLoading.value = false;
  }
}
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #FEF9F3 0%, #F5E6D3 100%);
  padding: 20px;
}

.login-container {
  width: 100%;
  max-width: 400px;
  background: #FFFFFF;
  border-radius: 12px;
  padding: 48px 40px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
}

.login-title {
  font-family: 'Noto Serif SC', serif;
  font-size: 36px;
  font-weight: 600;
  color: #3D3D3D;
  text-align: center;
  margin: 0 0 12px 0;
  letter-spacing: 2px;
}

.login-subtitle {
  font-size: 15px;
  color: #888888;
  text-align: center;
  margin: 0 0 48px 0;
  line-height: 1.6;
}

/* Action Buttons */
.action-buttons {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-bottom: 24px;
}

.action-btn {
  width: 100%;
  min-height: 120px;
  background: #FFFFFF;
  border: 2px solid #E8E0D5;
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
  padding: 20px;
}

.action-btn:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.15);
}

.login-btn {
  border-color: #D4663D;
  border-width: 2px;
}

.login-btn:hover {
  background: #FFF5F0;
  border-color: #C55A35;
  box-shadow: 0 8px 20px rgba(212, 102, 61, 0.25);
}

.register-btn {
  border-color: #E8E0D5;
}

.register-btn:hover {
  background: #FAFAFA;
  border-color: #D4663D;
}

.quick-login-btn {
  border-color: #E8E0D5;
  border-style: dashed;
}

.quick-login-btn:hover {
  background: #F0F8FF;
  border-color: #4A90E2;
  border-style: solid;
}

.btn-icon {
  font-size: 48px;
  line-height: 1;
}

.btn-text {
  font-size: 20px;
  font-weight: 600;
  color: #3D3D3D;
}

.btn-desc {
  font-size: 14px;
  color: #888888;
  line-height: 1.4;
}

/* Form Container */
.form-container {
  animation: fadeIn 0.3s ease;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.form-title {
  font-family: 'Noto Serif SC', serif;
  font-size: 24px;
  font-weight: 600;
  color: #3D3D3D;
  text-align: center;
  margin: 0 0 24px 0;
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
  margin-bottom: 16px;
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
  margin-bottom: 12px;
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
}

.back-btn:hover {
  background: #E8E8E8;
}

.error-message {
  color: #D4663D;
  font-size: 14px;
  text-align: center;
  margin: 12px 0 0 0;
  line-height: 1.5;
}
</style>
