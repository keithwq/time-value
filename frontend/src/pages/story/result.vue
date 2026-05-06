<template>
  <div class="page-wrapper">
    <!-- Header -->
    <Header
      title="生成结果"
      :showBack="true"
      @back="handleBack"
    />

    <!-- Loading -->
    <Loading :visible="isLoading" message="加载中..." />

    <!-- Main Content -->
    <main class="page-content">
      <div v-if="currentStory" class="result-container">
        <!-- Story Title -->
        <div class="story-header">
          <h1 class="story-title">{{ currentStory.title }}</h1>
          <p class="story-meta">
            <span>{{ formatDate(currentStory.createdAt) }}</span>
            <span class="status-badge" :class="`status-${currentStory.status}`">
              {{ getStatusLabel(currentStory.status) }}
            </span>
          </p>
        </div>

        <!-- Story Content -->
        <div class="story-content">
          <p v-for="(paragraph, index) in currentStory.content.split('\n')" :key="index" class="paragraph">
            {{ paragraph }}
          </p>
        </div>

        <!-- Story Stats -->
        <div class="story-stats">
          <div class="stat-item">
            <span class="stat-label">字数</span>
            <span class="stat-value">{{ currentStory.content.length }}</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">阅读时间</span>
            <span class="stat-value">{{ estimateReadTime }}分钟</span>
          </div>
        </div>

        <!-- Action Buttons -->
        <div class="action-buttons">
          <button class="button button-secondary" @click="handlePolish">
            润色
          </button>
          <button class="button button-secondary" @click="handleEdit">
            编辑
          </button>
          <button class="button button-secondary" @click="handleBackToQuestions">
            返回题目
          </button>
        </div>

        <div class="action-buttons">
          <button class="button button-primary" @click="handlePublishAndShare">
            发布与分享
          </button>
        </div>

        <!-- Error Message -->
        <p v-if="formError" class="form-error-message">{{ formError }}</p>
      </div>

      <!-- Empty State -->
      <div v-else class="empty-state">
        <p>暂无故事</p>
        <button class="button button-primary" @click="handleBack">
          返回
        </button>
      </div>
    </main>

    <!-- Modal -->
    <Modal
      :visible="showModal"
      title="提示"
      :content="modalContent"
      confirmText="确定"
      :showCancel="false"
      @confirm="handleModalConfirm"
      @update:visible="showModal = $event"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import Header from '@/components/common/Header.vue';
import Loading from '@/components/common/Loading.vue';
import Modal from '@/components/common/Modal.vue';
import { useStoryStore } from '@/stores/story';
import { useAuthStore } from '@/stores/auth';
import { formatDate } from '@/utils/format';

interface Story {
  id: number;
  title: string;
  content: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

const router = useRouter();
const route = useRoute();
const storyStore = useStoryStore();
const authStore = useAuthStore();

const isLoading = ref(false);
const formError = ref('');
const showModal = ref(false);
const modalContent = ref('');

const currentStory = computed(() => storyStore.currentStory as Story | null);

const estimateReadTime = computed(() => {
  if (!currentStory.value) return 0;
  // Assume 200 words per minute
  const wordCount = currentStory.value.content.length;
  return Math.max(1, Math.ceil(wordCount / 200));
});

onMounted(async () => {
  if (!authStore.isAuthenticated) {
    router.push('/login');
    return;
  }

  const storyId = route.params.id as string;
  if (!storyId) {
    formError.value = '故事ID不存在';
    return;
  }

  isLoading.value = true;
  try {
    await storyStore.fetchStory(parseInt(storyId, 10));
  } catch (error) {
    const message = error instanceof Error ? error.message : '加载故事失败';
    formError.value = message;
  } finally {
    isLoading.value = false;
  }
});

function getStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    draft: '草稿',
    published: '已发布',
    archived: '已归档',
  };
  return labels[status] || status;
}

async function handlePolish() {
  if (!currentStory.value) return;
  modalContent.value = '请选择润色风格';
  showModal.value = true;
}

function handleEdit() {
  if (!currentStory.value) return;
  router.push(`/edit/${currentStory.value.id}`);
}

async function handlePublishAndShare() {
  if (!currentStory.value) return;

  isLoading.value = true;
  try {
    await storyStore.publishStory(currentStory.value.id);
    // 发布后跳转到分享页
    router.push(`/share/${currentStory.value.id}`);
  } catch (error) {
    const message = error instanceof Error ? error.message : '发布失败';
    formError.value = message;
  } finally {
    isLoading.value = false;
  }
}

function handleBackToQuestions() {
  // 返回问卷页面
  router.push('/questionnaire');
}

function handleBack() {
  router.back();
}

function handleModalConfirm() {
  showModal.value = false;
}
</script>

<style scoped>
.page-wrapper {
  min-height: 100vh;
  background: var(--bg-main, #FEF9F3);
  display: flex;
  flex-direction: column;
}

.page-content {
  flex: 1;
  padding: 24px 20px;
  max-width: 100%;
}

.result-container {
  max-width: 600px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 32px;
}

.story-header {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.story-title {
  font-family: var(--serif, 'Noto Serif SC', serif);
  font-size: 28px;
  font-weight: 600;
  color: var(--text-primary, #3D3D3D);
  margin: 0;
  letter-spacing: 0.02em;
  line-height: 1.6;
}

.story-meta {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 12px;
  color: var(--text-secondary, #888888);
  margin: 0;
}

.status-badge {
  padding: 4px 8px;
  border-radius: 2px;
  font-size: 11px;
  font-weight: 600;
}

.status-draft {
  background: #F0F0F0;
  color: #666;
}

.status-published {
  background: #E8F5E9;
  color: #2E7D32;
}

.status-archived {
  background: #F5F5F5;
  color: #999;
}

.story-content {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.paragraph {
  font-size: 16px;
  color: var(--text-primary, #3D3D3D);
  margin: 0;
  line-height: 1.8;
  letter-spacing: 0.02em;
  text-align: justify;
}

.story-stats {
  display: flex;
  gap: 24px;
  padding: 16px;
  background: rgba(212, 102, 61, 0.05);
  border-radius: 4px;
}

.stat-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.stat-label {
  font-size: 12px;
  color: var(--text-secondary, #888888);
}

.stat-value {
  font-size: 18px;
  font-weight: 600;
  color: var(--color-primary, #D4663D);
}

.action-buttons {
  display: flex;
  gap: 12px;
}

.button {
  flex: 1;
  padding: 12px 16px;
  border: 1px solid var(--color-primary, #D4663D);
  font-size: 14px;
  font-weight: 600;
  font-family: var(--sans, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif);
  cursor: pointer;
  transition: all 0.3s ease;
  border-radius: 2px;
  min-height: 44px;
}

.button-primary {
  background: var(--color-primary, #D4663D);
  color: var(--bg-main, #FEF9F3);
}

.button-primary:hover {
  background: transparent;
  color: var(--color-primary, #D4663D);
}

.button-secondary {
  background: transparent;
  color: var(--color-primary, #D4663D);
}

.button-secondary:hover {
  background: var(--color-primary, #D4663D);
  color: var(--bg-main, #FEF9F3);
}

.share-section {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px;
  border: 1px solid var(--border-light, #E8E0D5);
  border-radius: 4px;
}

.share-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary, #3D3D3D);
  margin: 0;
}

.share-buttons {
  display: flex;
  gap: 12px;
}

.share-button {
  flex: 1;
  padding: 8px 12px;
  border: 1px solid var(--border-light, #E8E0D5);
  background: transparent;
  color: var(--text-primary, #3D3D3D);
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  border-radius: 2px;
  min-height: 40px;
}

.share-button:hover {
  border-color: var(--color-primary, #D4663D);
  color: var(--color-primary, #D4663D);
}

.form-error-message {
  font-size: 12px;
  color: #E74C3C;
  margin: 0;
  letter-spacing: 0.02em;
  text-align: center;
}

.empty-state {
  text-align: center;
  padding: 48px 20px;
  display: flex;
  flex-direction: column;
  gap: 24px;
  align-items: center;
}

.empty-state p {
  font-size: 16px;
  color: var(--text-secondary, #888888);
  margin: 0;
}

@media (max-width: 480px) {
  .page-content {
    padding: 16px 16px;
  }

  .result-container {
    gap: 24px;
  }

  .story-title {
    font-size: 24px;
  }

  .action-buttons {
    flex-direction: column;
  }

  .button {
    width: 100%;
  }
}
</style>
