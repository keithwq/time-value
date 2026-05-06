<template>
  <div class="page-wrapper">
    <!-- Header -->
    <Header
      title="补充信息"
      :showBack="true"
      @back="handleBack"
    />

    <!-- Loading -->
    <Loading :visible="isLoading" message="加载中..." />

    <!-- Main Content -->
    <main class="page-content">
      <!-- Empty State -->
      <div v-if="!isLoading && supplements.length === 0" class="empty-state">
        <div class="empty-icon">📝</div>
        <p class="empty-text">暂无补充信息</p>
        <p class="empty-subtext">点击下方的按钮添加补充</p>
      </div>

      <!-- Timeline -->
      <div v-else class="timeline">
        <div
          v-for="(supplement, index) in supplements"
          :key="supplement.id"
          class="timeline-item"
        >
          <!-- Timeline Line -->
          <div class="timeline-line">
            <div class="timeline-dot" :class="`type-${supplement.type}`"></div>
            <div v-if="index < supplements.length - 1" class="timeline-connector"></div>
          </div>

          <!-- Timeline Content -->
          <div class="timeline-content">
            <div class="content-header">
              <h4 class="content-title">{{ supplement.title }}</h4>
              <span class="content-type">{{ getTypeLabel(supplement.type) }}</span>
            </div>
            <p class="content-text">{{ supplement.content }}</p>

            <!-- Images -->
            <div v-if="supplement.images && supplement.images.length > 0" class="content-images">
              <img
                v-for="(image, imgIndex) in supplement.images"
                :key="imgIndex"
                :src="image"
                alt="补充图片"
                class="content-image"
                @click="handlePreviewImage(image)"
              />
            </div>

            <!-- Video -->
            <div v-if="supplement.video" class="content-video">
              <div class="video-placeholder" @click="handlePlayVideo(supplement.video)">
                <span class="video-icon">▶</span>
                <span class="video-text">播放视频</span>
              </div>
            </div>

            <div class="content-footer">
              <span class="content-date">{{ formatDateTime(supplement.createdAt) }}</span>
              <div class="content-actions">
                <button class="action-button" @click="handleEdit(supplement.id)">
                  编辑
                </button>
                <button class="action-button delete" @click="handleDelete(supplement.id)">
                  删除
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>

    <!-- Floating Action Button -->
    <button class="fab" @click="handleAdd">
      <span class="fab-icon">+</span>
    </button>

    <!-- Delete Confirmation Modal -->
    <Modal
      :visible="showDeleteModal"
      title="确认删除"
      content="确定要删除这条补充信息吗？此操作不可撤销。"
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
import { ref, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import Header from '@/components/common/Header.vue';
import Loading from '@/components/common/Loading.vue';
import Modal from '@/components/common/Modal.vue';
import { useAuthStore } from '@/stores/auth';
import { useSupplementStore } from '@/stores/supplement';
import { formatDateTime } from '@/utils/format';

interface Supplement {
  id: number;
  storyId: number;
  type: 'text' | 'image' | 'video' | 'other';
  title: string;
  content: string;
  images?: string[];
  video?: string;
  createdAt: string;
  updatedAt: string;
}

const router = useRouter();
const route = useRoute();
const authStore = useAuthStore();
const supplementStore = useSupplementStore();

const storyId = ref<number | null>(null);
const isLoading = ref(false);
const showModal = ref(false);
const showDeleteModal = ref(false);
const modalContent = ref('');
const deleteTargetId = ref<number | null>(null);

const supplements = ref<Supplement[]>([]);

onMounted(async () => {
  if (!authStore.isAuthenticated) {
    router.push('/login');
    return;
  }

  const id = route.query.storyId as string;
  if (!id) {
    modalContent.value = '缺少故事ID';
    showModal.value = true;
    return;
  }
  storyId.value = parseInt(id, 10);

  await loadSupplements();
});

async function loadSupplements() {
  if (!storyId.value) return;

  isLoading.value = true;
  try {
    const result = await supplementStore.fetchSupplements(storyId.value);
    supplements.value = (Array.isArray(result) ? result : []).map((item: any) => ({
      id: item.id,
      storyId: item.story_id || item.storyId,
      type: 'text',
      title: item.contributor_name || item.title || '补充',
      content: item.content || '',
      createdAt: item.created_at || item.createdAt,
      updatedAt: item.updated_at || item.updatedAt,
    }));
  } catch (error) {
    const message = error instanceof Error ? error.message : '加载失败';
    modalContent.value = message;
    showModal.value = true;
  } finally {
    isLoading.value = false;
  }
}

function getTypeLabel(type: string): string {
  const labels: Record<string, string> = {
    text: '文字',
    image: '图片',
    video: '视频',
    other: '其他',
  };
  return labels[type] || type;
}

function handlePreviewImage(image: string) {
  // TODO: 实现图片预览
  window.open(image, '_blank');
}

function handlePlayVideo(_video: string) {
  // TODO: 实现视频播放
  modalContent.value = '视频播放功能开发中';
  showModal.value = true;
}

function handleEdit(id: number) {
  router.push(`/supplement-edit/${id}?storyId=${storyId.value}`);
}

function handleDelete(id: number) {
  deleteTargetId.value = id;
  showDeleteModal.value = true;
}

async function confirmDelete() {
  if (!deleteTargetId.value) return;

  isLoading.value = true;
  try {
    await supplementStore.deleteSupplement(deleteTargetId.value);
    supplements.value = supplements.value.filter(s => s.id !== deleteTargetId.value);

    showDeleteModal.value = false;
    deleteTargetId.value = null;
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
  deleteTargetId.value = null;
}

function handleAdd() {
  router.push(`/supplement-add?storyId=${storyId.value}`);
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
  padding-bottom: 100px;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80px 20px;
  text-align: center;
}

.empty-icon {
  font-size: 64px;
  margin-bottom: 16px;
}

.empty-text {
  font-size: 18px;
  font-weight: 600;
  color: var(--text-primary, #3D3D3D);
  margin: 0 0 8px 0;
}

.empty-subtext {
  font-size: 14px;
  color: var(--text-secondary, #888888);
  margin: 0;
}

.timeline {
  max-width: 600px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 0;
}

.timeline-item {
  display: flex;
  gap: 16px;
}

.timeline-line {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 24px;
  flex-shrink: 0;
}

.timeline-dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: var(--color-primary, #D4663D);
  border: 2px solid var(--bg-main, #FEF9F3);
  box-shadow: 0 0 0 2px var(--color-primary, #D4663D);
}

.timeline-dot.type-text {
  background: var(--color-primary, #D4663D);
  box-shadow: 0 0 0 2px var(--color-primary, #D4663D);
}

.timeline-dot.type-image {
  background: #2C5F4F;
  box-shadow: 0 0 0 2px #2C5F4F;
}

.timeline-dot.type-video {
  background: #D4A03D;
  box-shadow: 0 0 0 2px #D4A03D;
}

.timeline-dot.type-other {
  background: #888888;
  box-shadow: 0 0 0 2px #888888;
}

.timeline-connector {
  flex: 1;
  width: 2px;
  background: var(--border-light, #E8E0D5);
  margin: 8px 0;
}

.timeline-content {
  flex: 1;
  padding-bottom: 32px;
}

.content-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
  margin-bottom: 8px;
}

.content-title {
  font-family: var(--serif, 'Noto Serif SC', serif);
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary, #3D3D3D);
  margin: 0;
  flex: 1;
}

.content-type {
  padding: 2px 8px;
  background: rgba(212, 102, 61, 0.1);
  color: var(--color-primary, #D4663D);
  font-size: 11px;
  font-weight: 600;
  border-radius: 2px;
  flex-shrink: 0;
}

.content-text {
  font-size: 14px;
  color: var(--text-secondary, #888888);
  margin: 0 0 12px 0;
  line-height: 1.6;
}

.content-images {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 12px;
}

.content-image {
  width: 80px;
  height: 80px;
  object-fit: cover;
  border-radius: 4px;
  cursor: pointer;
  transition: transform 0.3s ease;
}

.content-image:hover {
  transform: scale(1.05);
}

.content-video {
  margin-bottom: 12px;
}

.video-placeholder {
  width: 160px;
  height: 100px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  background: rgba(212, 102, 61, 0.05);
  border-radius: 4px;
  cursor: pointer;
  transition: background 0.3s ease;
}

.video-placeholder:hover {
  background: rgba(212, 102, 61, 0.1);
}

.video-icon {
  font-size: 24px;
  color: var(--color-primary, #D4663D);
}

.video-text {
  font-size: 12px;
  color: var(--text-secondary, #888888);
}

.content-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.content-date {
  font-size: 12px;
  color: var(--text-secondary, #888888);
}

.content-actions {
  display: flex;
  gap: 12px;
}

.action-button {
  background: none;
  border: none;
  color: var(--color-primary, #D4663D);
  font-size: 13px;
  cursor: pointer;
  padding: 0;
  transition: opacity 0.3s ease;
}

.action-button:hover {
  opacity: 0.8;
}

.action-button.delete {
  color: #E74C3C;
}

.fab {
  position: fixed;
  bottom: 24px;
  right: 24px;
  width: 56px;
  height: 56px;
  background: var(--color-primary, #D4663D);
  border: none;
  border-radius: 50%;
  color: var(--bg-main, #FEF9F3);
  font-size: 24px;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(212, 102, 61, 0.3);
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
}

.fab:hover {
  transform: scale(1.05);
  box-shadow: 0 6px 16px rgba(212, 102, 61, 0.4);
}

.fab-icon {
  line-height: 1;
}

@media (max-width: 480px) {
  .page-content {
    padding: 16px 16px 100px 16px;
  }

  .timeline-item {
    gap: 12px;
  }

  .content-header {
    flex-direction: column;
    gap: 8px;
  }

  .content-actions {
    gap: 16px;
  }

  .fab {
    bottom: 16px;
    right: 16px;
    width: 48px;
    height: 48px;
    font-size: 20px;
  }
}
</style>
