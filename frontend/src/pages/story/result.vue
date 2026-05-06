<template>
  <div class="page-wrapper">
    <Header title="生成结果" :showBack="true" @back="handleBack" />
    <Loading :visible="isLoading" message="加载中..." />

    <main class="page-content">
      <div v-if="currentStory" class="result-container">
        <div class="story-header">
          <h1 class="story-title">{{ currentStory.title }}</h1>
          <p class="story-meta">
            <span>{{ formatDate(currentStory.createdAt) }}</span>
            <span class="status-badge" :class="`status-${currentStory.status}`">
              {{ getStatusLabel(currentStory.status) }}
            </span>
          </p>
        </div>

        <section class="benefit-panel">
          <div class="benefit-card">
            <div class="benefit-label">免费润色</div>
            <div class="benefit-value">{{ freePolishStatusText }}</div>
          </div>
          <div class="benefit-card">
            <div class="benefit-label">主题深写</div>
            <div class="benefit-value">{{ hasThemeExpansion ? '已解锁' : '可购买解锁' }}</div>
          </div>
          <div class="benefit-card">
            <div class="benefit-label">人生回顾</div>
            <div class="benefit-value">{{ hasMemoirExpansion ? '已解锁' : '可购买解锁' }}</div>
          </div>
        </section>

        <div class="story-content">
          <p v-for="(paragraph, index) in contentParagraphs" :key="index" class="paragraph">
            {{ paragraph }}
          </p>
        </div>

        <div class="story-stats">
          <div class="stat-item">
            <span class="stat-label">字数</span>
            <span class="stat-value">{{ currentStory.content.length }}</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">阅读时间</span>
            <span class="stat-value">{{ estimateReadTime }} 分钟</span>
          </div>
        </div>

        <div class="action-grid">
          <button class="button button-secondary" :disabled="!canUseFreePolish" @click="handleFreePolish">
            {{ canUseFreePolish ? '免费润色一次' : '免费润色已用完' }}
          </button>
          <button class="button button-secondary" @click="handleEdit">编辑</button>
          <button class="button button-secondary" @click="handleBackToQuestions">返回题目</button>
        </div>

        <div class="upgrade-grid">
          <button class="button button-primary" @click="handleThemeExpansion">
            {{ hasThemeExpansion ? '使用主题深写' : '购买主题深写' }}
          </button>
          <button class="button button-primary" @click="handleMemoirExpansion">
            {{ hasMemoirExpansion ? '使用人生回顾' : '购买人生回顾' }}
          </button>
        </div>

        <div class="action-buttons">
          <button class="button button-primary" @click="handlePublishAndShare">发布与分享</button>
        </div>

        <p v-if="formError" class="form-error-message">{{ formError }}</p>
      </div>

      <div v-else class="empty-state">
        <p>暂无故事</p>
        <button class="button button-primary" @click="handleBack">返回</button>
      </div>
    </main>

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
import { computed, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import Header from '@/components/common/Header.vue';
import Loading from '@/components/common/Loading.vue';
import Modal from '@/components/common/Modal.vue';
import { useAuthStore } from '@/stores/auth';
import { useBillingStore } from '@/stores/billing';
import { useStoryStore } from '@/stores/story';
import { formatDate } from '@/utils/format';

interface Story {
  id: number;
  title: string;
  content: string;
  status: string;
  createdAt: string;
}

const router = useRouter();
const route = useRoute();
const authStore = useAuthStore();
const storyStore = useStoryStore();
const billingStore = useBillingStore();

const isLoading = ref(false);
const formError = ref('');
const showModal = ref(false);
const modalContent = ref('');

const currentStory = computed(() => storyStore.currentStory as Story | null);
const entitlementSummary = computed(() => billingStore.summary);
const contentParagraphs = computed(() =>
  currentStory.value?.content?.split('\n').filter(item => item.trim()) || []
);
const estimateReadTime = computed(() => {
  if (!currentStory.value) return 0;
  return Math.max(1, Math.ceil(currentStory.value.content.length / 200));
});
const canUseFreePolish = computed(() => {
  if (!currentStory.value) return false;

  return (
    entitlementSummary.value.free_polish.available &&
    currentStory.value.content.length <= entitlementSummary.value.free_polish.max_story_chars
  );
});
const freePolishStatusText = computed(() => {
  if (canUseFreePolish.value) return '可用 1 次';
  if (entitlementSummary.value.free_polish.used) return '已使用';
  return '仅限免费稿长度';
});
const hasThemeExpansion = computed(() => {
  if (!currentStory.value) return false;
  return billingStore.hasActiveEntitlement(currentStory.value.id, 'theme_expansion');
});
const hasMemoirExpansion = computed(() => {
  if (!currentStory.value) return false;
  return billingStore.hasActiveEntitlement(currentStory.value.id, 'memoir_expansion');
});

onMounted(async () => {
  if (!authStore.isAuthenticated) {
    router.push('/login');
    return;
  }

  const storyId = Number(route.params.id);
  if (!storyId) {
    formError.value = '故事ID不存在';
    return;
  }

  isLoading.value = true;
  try {
    await Promise.all([storyStore.fetchStory(storyId), billingStore.fetchEntitlements()]);
  } catch (error) {
    formError.value = error instanceof Error ? error.message : '加载失败';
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

async function handleFreePolish() {
  if (!currentStory.value || !canUseFreePolish.value) return;
  await handleStoryUpgrade('free_polish', '基础润色');
}

async function handleThemeExpansion() {
  if (!currentStory.value) return;
  if (!hasThemeExpansion.value) {
    await purchaseEntitlement('theme_expansion', '主题深写');
    return;
  }

  await handleStoryUpgrade('theme_expansion', '主题深写');
}

async function handleMemoirExpansion() {
  if (!currentStory.value) return;
  if (!hasMemoirExpansion.value) {
    await purchaseEntitlement('memoir_expansion', '人生回顾');
    return;
  }

  await handleStoryUpgrade('memoir_expansion', '人生回顾');
}

async function purchaseEntitlement(
  productCode: 'theme_expansion' | 'memoir_expansion',
  label: string
) {
  if (!currentStory.value) return;

  isLoading.value = true;
  formError.value = '';
  try {
    await billingStore.purchaseAndActivate(currentStory.value.id, productCode);
    modalContent.value = `${label}已解锁，可以立即使用。`;
    showModal.value = true;
  } catch (error) {
    formError.value = error instanceof Error ? error.message : '购买失败';
  } finally {
    isLoading.value = false;
  }
}

async function handleStoryUpgrade(
  entitlementType: 'free_polish' | 'theme_expansion' | 'memoir_expansion',
  style: string
) {
  if (!currentStory.value) return;

  isLoading.value = true;
  formError.value = '';
  try {
    await storyStore.polishStoryWithEntitlement(currentStory.value.id, style, entitlementType);
    await billingStore.fetchEntitlements();
    modalContent.value = `${style}已完成。`;
    showModal.value = true;
  } catch (error) {
    formError.value = error instanceof Error ? error.message : '处理失败';
  } finally {
    isLoading.value = false;
  }
}

function handleEdit() {
  if (!currentStory.value) return;
  router.push(`/edit/${currentStory.value.id}`);
}

function handleBackToQuestions() {
  router.push('/questionnaire');
}

async function handlePublishAndShare() {
  if (!currentStory.value) return;

  isLoading.value = true;
  formError.value = '';
  try {
    await storyStore.publishStory(currentStory.value.id);
    router.push(`/share/${currentStory.value.id}`);
  } catch (error) {
    formError.value = error instanceof Error ? error.message : '发布失败';
  } finally {
    isLoading.value = false;
  }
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
  background: var(--bg-main, #fef9f3);
  display: flex;
  flex-direction: column;
}

.page-content {
  flex: 1;
  padding: 24px 20px;
  max-width: 100%;
}

.result-container {
  max-width: 680px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 24px;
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
  color: var(--text-primary, #3d3d3d);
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
  background: #f0f0f0;
  color: #666666;
}

.status-published {
  background: #e8f5e9;
  color: #2e7d32;
}

.status-archived {
  background: #f5f5f5;
  color: #999999;
}

.benefit-panel {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
}

.benefit-card {
  padding: 16px;
  border: 1px solid rgba(212, 102, 61, 0.2);
  background: linear-gradient(135deg, rgba(212, 102, 61, 0.08), rgba(212, 102, 61, 0.02));
  border-radius: 6px;
}

.benefit-label {
  font-size: 12px;
  color: var(--text-secondary, #888888);
  margin-bottom: 6px;
}

.benefit-value {
  font-size: 15px;
  font-weight: 600;
  color: var(--color-primary, #d4663d);
}

.story-content {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.paragraph {
  font-size: 16px;
  color: var(--text-primary, #3d3d3d);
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
  color: var(--color-primary, #d4663d);
}

.action-grid,
.upgrade-grid,
.action-buttons {
  display: flex;
  gap: 12px;
}

.button {
  flex: 1;
  padding: 12px 16px;
  border: 1px solid var(--color-primary, #d4663d);
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  border-radius: 2px;
  min-height: 48px;
}

.button:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.button-primary {
  background: var(--color-primary, #d4663d);
  color: var(--bg-main, #fef9f3);
}

.button-primary:hover:not(:disabled) {
  background: transparent;
  color: var(--color-primary, #d4663d);
}

.button-secondary {
  background: transparent;
  color: var(--color-primary, #d4663d);
}

.button-secondary:hover:not(:disabled) {
  background: var(--color-primary, #d4663d);
  color: var(--bg-main, #fef9f3);
}

.form-error-message {
  font-size: 13px;
  color: #e74c3c;
  margin: 0;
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

@media (max-width: 480px) {
  .page-content {
    padding: 16px;
  }

  .story-title {
    font-size: 24px;
  }

  .benefit-panel {
    grid-template-columns: 1fr;
  }

  .action-grid,
  .upgrade-grid,
  .action-buttons {
    flex-direction: column;
  }
}
</style>
