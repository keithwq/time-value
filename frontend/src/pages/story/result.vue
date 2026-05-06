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

        <section class="commerce-panel">
          <div class="commerce-copy">
            <h2 class="commerce-title">继续整理这篇故事</h2>
            <p class="commerce-note">可先免费润色一次，也可以购买扩写服务。</p>
          </div>

          <div class="entitlement-summary">
            <div class="summary-item">
              <span class="summary-label">免费润色</span>
              <span class="summary-value" :class="{ unavailable: !freePolishAvailable }">
                {{ freePolishAvailable ? '可用' : '已使用' }}
              </span>
            </div>
            <div class="summary-item">
              <span class="summary-label">主题深写</span>
              <span class="summary-value" :class="{ available: hasThemeExpansion }">
                {{ hasThemeExpansion ? '已拥有' : '未购买' }}
              </span>
            </div>
            <div class="summary-item">
              <span class="summary-label">人生回顾</span>
              <span class="summary-value" :class="{ available: hasMemoirExpansion }">
                {{ hasMemoirExpansion ? '已拥有' : '未购买' }}
              </span>
            </div>
          </div>

          <div class="service-grid">
            <button
              class="service-card"
              :class="{ active: selectedService === 'free_polish' }"
              type="button"
              @click="selectedService = 'free_polish'"
            >
              <span class="service-name">免费润色</span>
              <span class="service-desc">保留原意，顺一遍表达</span>
            </button>
            <button
              class="service-card"
              :class="{ active: selectedService === 'theme_expansion' }"
              type="button"
              @click="selectedService = 'theme_expansion'"
            >
              <span class="service-name">主题深写</span>
              <span class="service-desc">围绕一个重点继续写深</span>
            </button>
            <button
              class="service-card"
              :class="{ active: selectedService === 'memoir_expansion' }"
              type="button"
              @click="selectedService = 'memoir_expansion'"
            >
              <span class="service-name">人生回顾</span>
              <span class="service-desc">扩成更完整的人生版本</span>
            </button>
          </div>

          <div class="style-panel">
            <label class="style-label" for="style-select">整理风格</label>
            <select id="style-select" v-model="selectedStyle" class="style-select">
              <option v-for="style in styleOptions" :key="style" :value="style">{{ style }}</option>
            </select>
          </div>

          <div v-if="pendingOrder" class="pending-order">
            <p class="pending-title">当前有一笔待支付订单</p>
            <p class="pending-text">
              {{ getProductLabel(pendingOrder.product_code) }}，订单号 {{ pendingOrder.order_no }}
            </p>
          </div>

          <div class="commerce-actions">
            <button
              class="button button-primary"
              :disabled="isActing"
              @click="handleServiceAction"
            >
              {{ primaryActionLabel }}
            </button>
          </div>

          <p v-if="actionMessage" class="action-message">{{ actionMessage }}</p>
        </section>

        <div class="story-content">
          <p
            v-for="(paragraph, index) in currentStory.content.split('\n')"
            :key="index"
            class="paragraph"
          >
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
            <span class="stat-value">{{ estimateReadTime }}分钟</span>
          </div>
        </div>

        <div class="action-buttons">
          <button class="button button-secondary" @click="handleEdit">编辑</button>
          <button class="button button-secondary" @click="handleBackToQuestions">返回题目</button>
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
      :visible="showPaymentModal"
      title="模拟支付"
      :content="paymentModalContent"
      confirmText="确认支付"
      cancelText="先不支付"
      :showCancel="true"
      @confirm="confirmPendingPayment"
      @cancel="cancelPendingPayment"
      @update:visible="showPaymentModal = $event"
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
import { useStoryStore } from '@/stores/story';
import { useUserStore } from '@/stores/user';
import { formatDate } from '@/utils/format';
import * as api from '@/services/api';

type ServiceType = 'free_polish' | 'theme_expansion' | 'memoir_expansion';

interface Story {
  id: number;
  title: string;
  content: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

interface PendingOrder {
  id: number;
  order_no: string;
  product_code: 'theme_expansion' | 'memoir_expansion';
  status: string;
  story_id: number;
}

const router = useRouter();
const route = useRoute();
const storyStore = useStoryStore();
const authStore = useAuthStore();
const userStore = useUserStore();

const isLoading = ref(false);
const isActing = ref(false);
const formError = ref('');
const actionMessage = ref('');
const selectedService = ref<ServiceType>('free_polish');
const selectedStyle = ref('文学风格');
const showPaymentModal = ref(false);
const pendingOrder = ref<PendingOrder | null>(null);

const styleOptions = ['文学风格', '简洁风格', '正式风格', '亲切风格'];

const currentStory = computed(() => storyStore.currentStory as Story | null);
const entitlements = computed(() => userStore.entitlements);

const freePolishAvailable = computed(() => Boolean(entitlements.value?.free_polish.available));
const hasThemeExpansion = computed(() =>
  Boolean(
    entitlements.value?.paid_entitlements.some(
      item => item.story_id === currentStory.value?.id && item.product_code === 'theme_expansion' && item.status === 'active'
    )
  )
);
const hasMemoirExpansion = computed(() =>
  Boolean(
    entitlements.value?.paid_entitlements.some(
      item => item.story_id === currentStory.value?.id && item.product_code === 'memoir_expansion' && item.status === 'active'
    )
  )
);

const paymentModalContent = computed(() => {
  if (!pendingOrder.value) {
    return '当前没有待支付订单。';
  }

  return `确认支付“${getProductLabel(pendingOrder.value.product_code)}”订单后，将立即为这篇故事开通一次对应权益。`;
});

const primaryActionLabel = computed(() => {
  if (isActing.value) {
    return '处理中...';
  }

  if (selectedService.value === 'free_polish') {
    return '立即润色';
  }

  const hasEntitlement =
    selectedService.value === 'theme_expansion' ? hasThemeExpansion.value : hasMemoirExpansion.value;

  if (hasEntitlement) {
    return '立即扩写';
  }

  if (pendingOrder.value && pendingOrder.value.product_code === selectedService.value) {
    return '去支付并扩写';
  }

  return '购买并扩写';
});

const estimateReadTime = computed(() => {
  if (!currentStory.value) return 0;
  return Math.max(1, Math.ceil(currentStory.value.content.length / 200));
});

onMounted(async () => {
  if (!authStore.isAuthenticated) {
    router.push('/login');
    return;
  }

  const storyId = route.params.id as string;
  if (!storyId) {
    formError.value = '故事 ID 不存在';
    return;
  }

  isLoading.value = true;
  try {
    await Promise.all([
      storyStore.fetchStory(parseInt(storyId, 10)),
      userStore.fetchEntitlements(),
    ]);
  } catch (error) {
    formError.value = error instanceof Error ? error.message : '加载故事失败';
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

function getProductLabel(productCode: string): string {
  if (productCode === 'theme_expansion') return '主题深写';
  if (productCode === 'memoir_expansion') return '人生回顾';
  return productCode;
}

async function refreshEntitlements() {
  await userStore.fetchEntitlements();
}

async function handleServiceAction() {
  if (!currentStory.value) return;

  formError.value = '';
  actionMessage.value = '';

  if (selectedService.value === 'free_polish') {
    if (!freePolishAvailable.value) {
      formError.value = '免费润色已使用。';
      return;
    }

    await runPolish('free_polish');
    return;
  }

  const hasEntitlement =
    selectedService.value === 'theme_expansion' ? hasThemeExpansion.value : hasMemoirExpansion.value;

  if (hasEntitlement) {
    await runPolish(selectedService.value);
    return;
  }

  await createOrReuseOrder(selectedService.value);
}

async function runPolish(serviceType: ServiceType) {
  if (!currentStory.value) return;

  isActing.value = true;
  try {
    await storyStore.polishStory(currentStory.value.id, selectedStyle.value, serviceType);
    await refreshEntitlements();
    if (serviceType !== 'free_polish') {
      pendingOrder.value = null;
    }
    actionMessage.value =
      serviceType === 'free_polish'
        ? '已完成免费润色。'
        : `已完成${getProductLabel(serviceType)}。`;
  } catch (error) {
    formError.value = error instanceof Error ? error.message : '处理失败';
  } finally {
    isActing.value = false;
  }
}

async function createOrReuseOrder(productCode: 'theme_expansion' | 'memoir_expansion') {
  if (!currentStory.value) return;

  isActing.value = true;
  try {
    const result = await api.createOrder(productCode, currentStory.value.id);
    if (!result.success || !result.data) {
      throw new Error(result.error || '创建订单失败');
    }

    pendingOrder.value = result.data as PendingOrder;
    showPaymentModal.value = true;
  } catch (error) {
    formError.value = error instanceof Error ? error.message : '创建订单失败';
  } finally {
    isActing.value = false;
  }
}

async function confirmPendingPayment() {
  if (!pendingOrder.value) return;

  isActing.value = true;
  formError.value = '';

  try {
    const paid = await api.markOrderPaid(pendingOrder.value.id);
    if (!paid.success) {
      throw new Error(paid.error || '支付失败');
    }

    await refreshEntitlements();
    actionMessage.value = '支付成功，正在为您整理扩写内容。';
    showPaymentModal.value = false;
    await runPolish(pendingOrder.value.product_code);
  } catch (error) {
    formError.value = error instanceof Error ? error.message : '支付失败';
  } finally {
    isActing.value = false;
  }
}

function cancelPendingPayment() {
  actionMessage.value = '订单已保留，您下次回来可以继续支付。';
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
    router.push(`/share/${currentStory.value.id}`);
  } catch (error) {
    formError.value = error instanceof Error ? error.message : '发布失败';
  } finally {
    isLoading.value = false;
  }
}

function handleBackToQuestions() {
  router.push('/questionnaire');
}

function handleBack() {
  router.back();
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
}

.result-container {
  max-width: 760px;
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
  color: #666;
}

.status-published {
  background: #e8f5e9;
  color: #2e7d32;
}

.commerce-panel {
  padding: 20px;
  border: 1px solid #e8e0d5;
  border-radius: 6px;
  background: #fffdf9;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.commerce-title {
  margin: 0;
  font-size: 20px;
  color: #3d3d3d;
}

.commerce-note {
  margin: 4px 0 0;
  color: #6b5b4d;
  font-size: 14px;
}

.entitlement-summary {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
}

.summary-item {
  padding: 12px;
  border: 1px solid #e8e0d5;
  border-radius: 6px;
  background: #fff;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.summary-label {
  font-size: 13px;
  color: #888;
}

.summary-value {
  font-size: 18px;
  color: #3d3d3d;
  font-weight: 600;
}

.summary-value.available {
  color: #2e7d32;
}

.summary-value.unavailable {
  color: #b55a3c;
}

.service-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
}

.service-card {
  text-align: left;
  border: 1px solid #e8e0d5;
  background: #fff;
  border-radius: 6px;
  min-height: 96px;
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  cursor: pointer;
}

.service-card.active {
  border-color: #d4663d;
  background: #fff5f0;
}

.service-name {
  font-size: 18px;
  font-weight: 600;
  color: #3d3d3d;
}

.service-desc {
  font-size: 13px;
  color: #6b5b4d;
  line-height: 1.5;
}

.style-panel {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.style-label {
  font-size: 14px;
  color: #6b5b4d;
}

.style-select {
  min-height: 48px;
  border: 1px solid #e8e0d5;
  border-radius: 6px;
  padding: 0 14px;
  font-size: 16px;
  background: #fff;
}

.pending-order {
  padding: 14px;
  border-radius: 6px;
  background: rgba(212, 102, 61, 0.08);
}

.pending-title,
.pending-text,
.action-message {
  margin: 0;
}

.pending-title {
  font-size: 15px;
  font-weight: 600;
  color: #3d3d3d;
}

.pending-text,
.action-message {
  font-size: 14px;
  color: #6b5b4d;
  line-height: 1.6;
}

.story-content {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.paragraph {
  font-size: 18px;
  color: #3d3d3d;
  margin: 0;
  line-height: 1.8;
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
  color: #888888;
}

.stat-value {
  font-size: 18px;
  font-weight: 600;
  color: #d4663d;
}

.action-buttons,
.commerce-actions {
  display: flex;
  gap: 12px;
}

.button {
  flex: 1;
  min-height: 48px;
  padding: 12px 16px;
  border: 1px solid #d4663d;
  border-radius: 4px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
}

.button-primary {
  background: #d4663d;
  color: #fef9f3;
}

.button-secondary {
  background: transparent;
  color: #d4663d;
}

.form-error-message {
  color: #e74c3c;
  font-size: 14px;
  margin: 0;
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
  font-size: 18px;
  color: #888888;
  margin: 0;
}

@media (max-width: 640px) {
  .page-content {
    padding: 16px;
  }

  .entitlement-summary,
  .service-grid,
  .action-buttons {
    grid-template-columns: 1fr;
    flex-direction: column;
  }
}
</style>
