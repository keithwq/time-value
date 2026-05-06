<template>
  <div class="page-wrapper">
    <!-- Header -->
    <Header
      title="分享故事"
      :showBack="true"
      @back="handleBack"
    />

    <!-- Loading -->
    <Loading :visible="isLoading" message="加载中..." />

    <!-- Main Content -->
    <main class="page-content">
      <div v-if="currentStory" class="share-container">
        <!-- Story Preview -->
        <div class="story-preview">
          <h3 class="preview-title">{{ currentStory.title || '无标题' }}</h3>
          <p class="preview-summary">{{ getSummary(currentStory.content) }}</p>
        </div>

        <!-- Share Link Section -->
        <div class="share-section">
          <h4 class="section-title">分享链接</h4>
          <div class="link-box">
            <input
              type="text"
              class="link-input"
              :value="shareUrl"
              readonly
            />
            <button class="copy-button" @click="handleCopyLink">
              {{ copied ? '已复制' : '复制' }}
            </button>
          </div>
        </div>

        <!-- QR Code Section -->
        <div class="share-section">
          <h4 class="section-title">二维码</h4>
          <div class="qr-code-container">
            <div class="qr-code">
              <!-- TODO: 使用真实二维码生成库 -->
              <div class="qr-placeholder">
                <span class="qr-icon">📱</span>
                <span class="qr-text">二维码</span>
              </div>
            </div>
            <p class="qr-hint">扫描二维码查看故事</p>
          </div>
        </div>

        <!-- Share Stats -->
        <div class="stats-section">
          <div class="stat-item">
            <span class="stat-value">{{ shareStats.views }}</span>
            <span class="stat-label">浏览次数</span>
          </div>
          <div class="stat-item">
            <span class="stat-value">{{ shareStats.shares }}</span>
            <span class="stat-label">分享次数</span>
          </div>
        </div>

        <!-- Share Buttons -->
        <div class="share-buttons-section">
          <h4 class="section-title">分享到</h4>
          <div class="share-buttons">
            <button class="share-button wechat" @click="handleShare('wechat')">
              <span class="share-icon">💬</span>
              <span class="share-label">微信</span>
            </button>
            <button class="share-button qq" @click="handleShare('qq')">
              <span class="share-icon">🐧</span>
              <span class="share-label">QQ</span>
            </button>
            <button class="share-button weibo" @click="handleShare('weibo')">
              <span class="share-icon">📢</span>
              <span class="share-label">微博</span>
            </button>
          </div>
        </div>
      </div>

      <!-- Empty State -->
      <div v-else class="empty-state">
        <p>故事不存在</p>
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
import { truncateText } from '@/utils/format';

interface Story {
  id: number;
  title: string;
  content: string;
  status: 'draft' | 'published' | 'archived';
  createdAt: string;
  updatedAt: string;
}

interface ShareStats {
  views: number;
  shares: number;
}

const router = useRouter();
const route = useRoute();
const storyStore = useStoryStore();
const authStore = useAuthStore();

const isLoading = ref(false);
const showModal = ref(false);
const modalContent = ref('');
const copied = ref(false);

const currentStory = computed(() => storyStore.currentStory as Story | null);

const shareUrl = ref('');

const shareStats = ref<ShareStats>({
  views: 0,
  shares: 0,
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
      modalContent.value = '故事不存在';
      showModal.value = true;
      return;
    }

    // 调用后端 API 创建分享链接
    const shareData = await storyStore.createShareLink(parseInt(storyId), 'view', 30);
    shareUrl.value = shareData.share_url || `${window.location.origin}/share-view/${shareData.share_token}`;
  } catch (error) {
    const message = error instanceof Error ? error.message : '加载故事失败';
    modalContent.value = message;
    showModal.value = true;
  } finally {
    isLoading.value = false;
  }
});

function getSummary(content: string): string {
  if (!content) return '暂无内容';
  return truncateText(content, 150);
}

async function handleCopyLink() {
  try {
    await navigator.clipboard.writeText(shareUrl.value);
    copied.value = true;
    setTimeout(() => {
      copied.value = false;
    }, 2000);
  } catch (err) {
    modalContent.value = '复制失败，请手动复制';
    showModal.value = true;
  }
}

function handleShare(platform: string) {
  if (!currentStory.value) return;

  const shareText = `我的故事：${currentStory.value.title}`;
  const url = shareUrl.value;

  const urls: Record<string, string> = {
    wechat: `weixin://dl/business/?t=${encodeURIComponent(shareText)}&link=${encodeURIComponent(url)}`,
    qq: `mqqapi://share/to_qzone?url=${encodeURIComponent(url)}&title=${encodeURIComponent(shareText)}`,
    weibo: `https://service.weibo.com/share/share.php?url=${encodeURIComponent(url)}&title=${encodeURIComponent(shareText)}`,
  };

  if (urls[platform]) {
    window.open(urls[platform], '_blank');
    // TODO: 替换为真实 API 记录分享次数
    shareStats.value.shares++;
  }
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

.share-container {
  max-width: 480px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.story-preview {
  padding: 20px;
  background: #FFFFFF;
  border: 1px solid var(--border-light, #E8E0D5);
  border-radius: 4px;
}

.preview-title {
  font-family: var(--serif, 'Noto Serif SC', serif);
  font-size: 18px;
  font-weight: 600;
  color: var(--text-primary, #3D3D3D);
  margin: 0 0 12px 0;
}

.preview-summary {
  font-size: 14px;
  color: var(--text-secondary, #888888);
  margin: 0;
  line-height: 1.6;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.share-section {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.section-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary, #3D3D3D);
  margin: 0;
}

.link-box {
  display: flex;
  gap: 8px;
}

.link-input {
  flex: 1;
  padding: 12px 16px;
  border: 1px solid var(--border-light, #E8E0D5);
  border-radius: 2px;
  font-size: 14px;
  color: var(--text-primary, #3D3D3D);
  background: #FFFFFF;
  outline: none;
}

.copy-button {
  padding: 12px 20px;
  background: var(--color-primary, #D4663D);
  border: 1px solid var(--color-primary, #D4663D);
  color: var(--bg-main, #FEF9F3);
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  border-radius: 2px;
  white-space: nowrap;
}

.copy-button:hover {
  background: transparent;
  color: var(--color-primary, #D4663D);
}

.qr-code-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 24px;
  background: #FFFFFF;
  border: 1px solid var(--border-light, #E8E0D5);
  border-radius: 4px;
}

.qr-code {
  width: 160px;
  height: 160px;
}

.qr-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: rgba(212, 102, 61, 0.05);
  border-radius: 4px;
  gap: 8px;
}

.qr-icon {
  font-size: 48px;
}

.qr-text {
  font-size: 12px;
  color: var(--text-secondary, #888888);
}

.qr-hint {
  font-size: 12px;
  color: var(--text-secondary, #888888);
  margin: 0;
}

.stats-section {
  display: flex;
  gap: 24px;
  padding: 20px;
  background: rgba(212, 102, 61, 0.05);
  border-radius: 4px;
}

.stat-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.stat-value {
  font-size: 24px;
  font-weight: 600;
  color: var(--color-primary, #D4663D);
}

.stat-label {
  font-size: 12px;
  color: var(--text-secondary, #888888);
}

.share-buttons-section {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.share-buttons {
  display: flex;
  gap: 12px;
}

.share-button {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 16px;
  background: #FFFFFF;
  border: 1px solid var(--border-light, #E8E0D5);
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.share-button:hover {
  border-color: var(--color-primary, #D4663D);
  transform: translateY(-2px);
}

.share-icon {
  font-size: 24px;
}

.share-label {
  font-size: 12px;
  color: var(--text-primary, #3D3D3D);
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

.button {
  padding: 12px 32px;
  background: var(--color-primary, #D4663D);
  border: 1px solid var(--color-primary, #D4663D);
  color: var(--bg-main, #FEF9F3);
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  border-radius: 2px;
}

.button:hover {
  background: transparent;
  color: var(--color-primary, #D4663D);
}

@media (max-width: 480px) {
  .page-content {
    padding: 16px 16px;
  }

  .share-container {
    gap: 20px;
  }

  .link-box {
    flex-direction: column;
  }

  .copy-button {
    width: 100%;
  }

  .qr-code {
    width: 120px;
    height: 120px;
  }

  .share-buttons {
    flex-direction: column;
  }

  .share-button {
    flex-direction: row;
    justify-content: center;
  }
}
</style>
