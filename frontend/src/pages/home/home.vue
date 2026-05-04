<template>
  <div class="home-page">
    <header class="home-header">
      <h1 class="home-title">时光价值</h1>
      <p class="home-subtitle">记录传承人的故事</p>
    </header>

    <main class="home-content">
      <div class="welcome-section">
        <p class="welcome-text">欢迎</p>
        <p class="welcome-sub">请选择您的身份</p>
      </div>

      <div class="action-buttons">
        <button class="action-btn register-btn" @click="handleRegister">
          <span class="btn-icon">✨</span>
          <span class="btn-text">注册</span>
          <span class="btn-desc">我是新用户，开始记录故事</span>
        </button>

        <button class="action-btn login-btn" @click="handleLogin">
          <span class="btn-icon">📝</span>
          <span class="btn-text">登录</span>
          <span class="btn-desc">我是老用户，继续我的故事</span>
        </button>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';

const router = useRouter();
const authStore = useAuthStore();

onMounted(() => {
  if (!authStore.isAuthenticated) {
    router.push('/login');
  }
});

function handleRegister() {
  // 注册（新用户）→ 选择采访者
  router.push('/interviewer-select');
}

function handleLogin() {
  // 登录（老用户）→ 直接进入问卷
  router.push('/questionnaire');
}
</script>

<style scoped>
.home-page {
  min-height: 100vh;
  background: #FEF9F3;
  display: flex;
  flex-direction: column;
}

.home-header {
  background: #FFFFFF;
  padding: 24px 20px;
  border-bottom: 1px solid #E8E0D5;
  text-align: center;
}

.home-title {
  font-family: 'Noto Serif SC', serif;
  font-size: 28px;
  font-weight: 600;
  color: #3D3D3D;
  margin: 0 0 8px 0;
}

.home-subtitle {
  font-size: 14px;
  color: #888888;
  margin: 0;
}

.home-content {
  flex: 1;
  padding: 40px 20px;
  max-width: 600px;
  margin: 0 auto;
  width: 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.welcome-section {
  text-align: center;
  margin-bottom: 48px;
}

.welcome-text {
  font-size: 32px;
  font-weight: 600;
  color: #3D3D3D;
  margin: 0 0 12px 0;
}

.welcome-sub {
  font-size: 16px;
  color: #888888;
  margin: 0;
}

.action-buttons {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.action-btn {
  width: 100%;
  min-height: 140px;
  background: #FFFFFF;
  border: 2px solid #E8E0D5;
  border-radius: 12px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  cursor: pointer;
  transition: all 0.3s ease;
  padding: 24px;
}

.action-btn:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
}

.register-btn {
  border-color: #D4663D;
  border-width: 3px;
}

.register-btn:hover {
  background: #FFF5F0;
  border-color: #C55A35;
  box-shadow: 0 8px 24px rgba(212, 102, 61, 0.25);
}

.login-btn:hover {
  background: #F8F8F8;
  border-color: #CCCCCC;
}

.btn-icon {
  font-size: 56px;
  line-height: 1;
}

.btn-text {
  font-size: 22px;
  font-weight: 600;
  color: #3D3D3D;
}

.btn-desc {
  font-size: 15px;
  color: #888888;
  line-height: 1.5;
}
</style>
