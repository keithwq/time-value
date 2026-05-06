<template>
  <div class="page-wrapper">
    <!-- Header -->
    <Header
      title="故事详情"
      :showBack="true"
      @back="handleBack"
    />

    <!-- Loading -->
    <Loading :visible="isLoading" message="加载中..." />

    <!-- Main Content -->
    <main class="page-content">
      <div v-if="currentStory" class="detail-container">
        <!-- Story Header -->
        <div class="story-header">
          <h1 class="story-title">{{ currentStory.title || '无标题' }}</h1>
          <div class="story-meta">
            <span class="meta-item">{{ formatDate(currentStory.createdAt) }}</span>
            <span class="meta-separator">·</span>
            <span class="meta-item">{{ currentStory.content?.length || 0 }} 字</span>
            <span class="meta-separator">·</span>
            <span class="status-badge" :class="`status-${currentStory.status}`">
              {{ getStatusLabel(currentStory.status) }}
            </span>
          </div>
        </div>

        <!-- Story Content -->
        <div class="story-content">
          <p
            v-for="(paragraph, index) in contentParagraphs"
            :key="index"
            class="paragraph"
          >
            {{ paragraph }}
          </p>
        </div>

        <!-- Story Stats -->
        <div class="story-stats">
          <div class="stat-item">
            <span class="stat-label">创建时间</span>
            <span class="stat-value">{{ formatDateTime(currentStory.createdAt) }}</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">更新时间</span>
            <span class="stat-value">{{ formatDateTime(currentStory.updatedAt) }}</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">预计阅读</span>
            <span class="stat-value">{{ estimateReadTime }} 分钟</span>
          </div>
        </div>

        <!-- Action Buttons -->
        <div class="action-buttons">
          <button class="button button-secondary" @click="handleEdit">
            编辑
          </button>
          <button class="button button-secondary" @click="handleShare">
            分享
          </button>
          <button class="button button-danger" @click="handleDelete">
            删除
          </button>
        </div>
      </div>

      <!-- Empty State -->
      <div v-else class="empty-state">
        <p>故事不存在或已被删除</p>
        <button class="button button-primary" @click="handleBack">
          返回
        </button>
      </div>
    </main>

    <!-- Delete Confirmation Modal -->
    <Modal
      :visible="showDeleteModal"
      title="确认删除"
      content="确定要删除这个故事吗？此操作不可撤销。"
      confirmText="删除"
      cancelText="取消"
      :showCancel="true"
      @confirm="confirmDelete"
      @cancel="cancelDelete"
      @update:visible="showDeleteModal = $event"
    />

    <!-- Info Modal -->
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
import { formatDate, formatDateTime } from '@/utils/format';

interface Story {
  id: number;
  userId: number;
  title: string;
  content: string;
  status: 'draft' | 'published' | 'archived';
  createdAt: string;
  updatedAt: string;
}

const router = useRouter();
const route = useRoute();
const storyStore = useStoryStore();
const authStore = useAuthStore();

const isLoading = ref(false);
const showModal = ref(false);
const showDeleteModal = ref(false);
const modalContent = ref('');

const currentStory = computed(() => storyStore.currentStory as Story | null);

const contentParagraphs = computed(() => {
  if (!currentStory.value?.content) return [];
  return currentStory.value.content.split('\n').filter(p => p.trim());
});

const estimateReadTime = computed(() => {
  if (!currentStory.value?.content) return 0;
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
    modalContent.value = '故事ID不存在';
    showModal.value = true;
    return;
  }

  isLoading.value = true;
  try {
    await storyStore.fetchStory(parseInt(storyId));
    if (!currentStory.value) {
      modalContent.value = '故事不存在或已被删除';
      showModal.value = true;
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : '加载故事失败';
    modalContent.value = message;
    showModal.value = true;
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

function handleEdit() {
  if (!currentStory.value) return;
  router.push(`/edit/${currentStory.value.id}`);
}

function handleShare() {
  if (!currentStory.value) return;
  router.push(`/share/${currentStory.value.id}`);
}

function handleDelete() {
  showDeleteModal.value = true;
}

async function confirmDelete() {
  if (!currentStory.value) return;

  isLoading.value = true;
  try {
    await storyStore.deleteStory(currentStory.value.id);
    showDeleteModal.value = false;
    router.push('/interviewer-select');
  } catch (error) {
    const message = error instanceof Error ? error.message : '删除失败';
    modalContent.value = message;
    showModal.value = true;
  } finally {
    isLoading.value = false;
  }
}

function cancelDelete() {
  showDeleteModal.value = false;
}

function handleBack() {
  router.back();
}

function handleModalConfirm() {
  showModal.value = false;
  if (!currentStory.value) {
    router.push('/interviewer-select');
  }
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

.detail-container {
  max-width: 680px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 32px;
}

.story-header {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding-bottom: 24px;
  border-bottom: 1px solid var(--border-light, #E8E0D5);
}

.story-title {
  font-family: var(--serif, 'Noto Serif SC', serif);
  font-size: 28px;
  font-weight: 600;
  color: var(--text-primary, #3D3D3D);
  margin: 0;
  line-height: 1.4;
  letter-spacing: 0.02em;
}

.story-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: var(--text-secondary, #888888);
}

.meta-item {
  white-space: nowrap;
}

.meta-separator {
  opacity: 0.5;
}

.status-badge {
  padding: 2px 8px;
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
  gap: 20px;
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
  flex-wrap: wrap;
  gap: 24px;
  padding: 20px;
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
  font-size: 14px;
  font-weight: 500;
  color: var(--text-primary, #3D3D3D);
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

.button-danger {
  border-color: #E74C3C;
  color: #E74C3C;
}

.button-danger:hover {
  background: #E74C3C;
  color: var(--bg-main, #FEF9F3);
}

.empty-state {
  text-align: center;
  padding: 80px 20px;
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

  .detail-container {
    gap: 24px;
  }

  .story-title {
    font-size: 22px;
  }

  .story-meta {
    flex-wrap: wrap;
  }

  .paragraph {
    font-size: 15px;
  }

  .action-buttons {
    flex-direction: column;
  }

  .button {
    width: 100%;
  }
}
</style>
