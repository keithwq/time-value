<template>
  <div class="conversation-page">
    <!-- Header -->
    <div class="conv-header">
      <button class="back-btn" @click="handleBack">
        <span class="back-icon">←</span>
        <span>返回</span>
      </button>
      <h1 class="conv-title">您的故事</h1>
      <div class="progress-info">{{ answeredCount }}/{{ totalCount }}</div>
    </div>

    <!-- Progress Bar -->
    <div class="progress-bar-container">
      <div class="progress-bar" :style="{ width: progressPercent + '%' }"></div>
    </div>

    <!-- Conversation Content -->
    <div class="conv-content">
      <!-- Current Question -->
      <div class="question-card">
        <div class="question-number">问题 {{ answeredCount + 1 }}</div>
        <h2 class="question-text">{{ currentQuestion?.content }}</h2>
        <p v-if="currentQuestion?.hint" class="question-hint">{{ currentQuestion.hint }}</p>
      </div>

      <!-- Answer Input -->
      <div class="answer-section">
        <textarea
          v-model="userAnswer"
          class="answer-input"
          placeholder="请输入您的回答..."
          rows="6"
          maxlength="2000"
          @keydown.ctrl.enter="submitAnswer"
        ></textarea>
        <div class="answer-actions">
          <span class="char-count">{{ userAnswer.length }}/2000</span>
          <button
            class="submit-btn"
            @click="submitAnswer"
            :disabled="!userAnswer.trim() || isLoading"
          >
            <span v-if="isLoading">提交中...</span>
            <span v-else>提交回答</span>
          </button>
        </div>
      </div>

      <!-- Error Message -->
      <p v-if="errorMessage" class="error-message">{{ errorMessage }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import * as api from '@/services/api';

const router = useRouter();
const route = useRoute();
const authStore = useAuthStore();

const conversationId = ref('');
const currentQuestion = ref<any>(null);
const userAnswer = ref('');
const answeredCount = ref(0);
const totalCount = ref(16);
const isLoading = ref(false);
const errorMessage = ref('');

const progressPercent = computed(() => {
  return totalCount.value > 0 ? (answeredCount.value / totalCount.value) * 100 : 0;
});

async function initConversation() {
  try {
    isLoading.value = true;
    errorMessage.value = '';

    // 默认使用第一个采访者（后续可以让用户选择）
    const interviewerId = route.query.interviewerId || 'zhanglaoshi';

    const response = await api.initConversation(
      authStore.user?.id || authStore.user?.phone,
      interviewerId
    );

    conversationId.value = response.data.conversationId;
    currentQuestion.value = response.data.firstQuestion;
  } catch (error: any) {
    errorMessage.value = error.message || '初始化对话失败';
  } finally {
    isLoading.value = false;
  }
}

async function submitAnswer() {
  if (!userAnswer.value.trim() || isLoading.value) return;

  try {
    isLoading.value = true;
    errorMessage.value = '';

    const interviewerId = route.query.interviewerId || 'zhanglaoshi';

    const response = await api.submitConversationAnswer(
      conversationId.value,
      userAnswer.value,
      interviewerId
    );

    answeredCount.value = response.data.answeredCount;
    totalCount.value = response.data.totalCount;

    if (response.data.isComplete) {
      // 对话完成，跳转到生成页面
      const answerId = response.data.answerId;
      router.push(`/generating?answerId=${answerId}`);
    } else {
      // 显示下一个问题
      currentQuestion.value = response.data.nextQuestion;
      userAnswer.value = '';
    }
  } catch (error: any) {
    errorMessage.value = error.message || '提交失败';
  } finally {
    isLoading.value = false;
  }
}

function handleBack() {
  router.push('/login');
}

onMounted(() => {
  initConversation();
});
</script>

<style scoped>
.conversation-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #FEF9F3 0%, #F5E6D3 100%);
  padding-bottom: 40px;
}

/* Header */
.conv-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  background: #FFFFFF;
  border-bottom: 1px solid #E8E0D5;
  position: sticky;
  top: 0;
  z-index: 100;
}

.back-btn {
  display: flex;
  align-items: center;
  gap: 4px;
  background: none;
  border: none;
  color: #3D3D3D;
  font-size: 15px;
  cursor: pointer;
  padding: 8px 12px;
  border-radius: 4px;
  transition: background 0.2s;
}

.back-btn:hover {
  background: #F5F5F5;
}

.back-icon {
  font-size: 18px;
}

.conv-title {
  font-family: 'Noto Serif SC', serif;
  font-size: 20px;
  font-weight: 600;
  color: #3D3D3D;
  margin: 0;
}

.progress-info {
  font-size: 14px;
  color: #888888;
  font-weight: 500;
}

/* Progress Bar */
.progress-bar-container {
  height: 4px;
  background: #E8E0D5;
  position: relative;
}

.progress-bar {
  height: 100%;
  background: linear-gradient(90deg, #D4663D 0%, #E8824D 100%);
  transition: width 0.3s ease;
}

/* Content */
.conv-content {
  max-width: 800px;
  margin: 0 auto;
  padding: 40px 20px;
}

/* Question Card */
.question-card {
  background: #FFFFFF;
  border-radius: 12px;
  padding: 32px;
  margin-bottom: 24px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
}

.question-number {
  font-size: 13px;
  color: #D4663D;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: 16px;
}

.question-text {
  font-family: 'Noto Serif SC', serif;
  font-size: 24px;
  font-weight: 600;
  color: #3D3D3D;
  margin: 0 0 12px 0;
  line-height: 1.5;
}

.question-hint {
  font-size: 15px;
  color: #888888;
  margin: 0;
  line-height: 1.6;
}

/* Answer Section */
.answer-section {
  background: #FFFFFF;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
}

.answer-input {
  width: 100%;
  padding: 16px;
  border: 2px solid #E8E0D5;
  border-radius: 8px;
  font-size: 16px;
  color: #3D3D3D;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  outline: none;
  resize: vertical;
  line-height: 1.6;
  min-height: 120px;
  box-sizing: border-box;
  transition: border-color 0.2s;
}

.answer-input:focus {
  border-color: #D4663D;
}

.answer-input::placeholder {
  color: #CCCCCC;
}

.answer-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 16px;
}

.char-count {
  font-size: 13px;
  color: #888888;
}

.submit-btn {
  height: 48px;
  padding: 0 32px;
  background: #D4663D;
  color: #FFFFFF;
  border: none;
  border-radius: 8px;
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
  transform: none;
}

.error-message {
  color: #D4663D;
  font-size: 14px;
  text-align: center;
  margin: 16px 0 0 0;
  line-height: 1.5;
}
</style>
