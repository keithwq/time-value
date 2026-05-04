<template>
  <div class="page-wrapper">
    <!-- Header -->
    <Header
      title="故事分享"
      :showBack="true"
      @back="handleBack"
    />

    <!-- Loading -->
    <Loading :visible="isLoading" message="加载中..." />

    <!-- Main Content -->
    <main class="page-content">
      <div v-if="story" class="view-container">
        <!-- Story Header -->
        <div class="story-header">
          <h1 class="story-title">{{ story.title || '无标题' }}</h1>
          <div class="story-meta">
            <span class="meta-author">{{ story.authorName || '匿名用户' }}</span>
            <span class="meta-separator">·</span>
            <span class="meta-date">{{ formatDate(story.createdAt) }}</span>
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
            <span class="stat-value">{{ story.content?.length || 0 }}</span>
            <span class="stat-label">字</span>
          </div>
          <div class="stat-item">
            <span class="stat-value">{{ estimateReadTime }}</span>
            <span class="stat-label">分钟阅读</span>
          </div>
        </div>

        <!-- Share Actions -->
        <div class="share-actions">
          <p class="share-hint">觉得这个故事不错？分享给更多人</p>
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

        <!-- Call to Action -->
        <div class="cta-section">
          <p class="cta-text">也想记录自己的故事？</p>
          <button class="cta-button" @click="handleCreateStory">
            开始创建
          </button>
        </div>
      </div>

      <!-- Empty State -->
      <div v-else class="empty-state">
        <div class="empty-icon">📖</div>
        <p class="empty-text">故事不存在或已被删除</p>
        <p class="empty-subtext">该分享链接可能已过期</p>
        <button class="button button-primary" @click="handleBack">
          返回首页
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
import { formatDate } from '@/utils/format';

interface SharedStory {
  id: number;
  title: string;
  content: string;
  authorName: string;
  createdAt: string;
  viewCount: number;
}

const router = useRouter();
const route = useRoute();
const storyStore = useStoryStore();

const isLoading = ref(false);
const showModal = ref(false);
const modalContent = ref('');

const story = ref<SharedStory | null>(null);

const contentParagraphs = computed(() => {
  if (!story.value?.content) return [];
  return story.value.content.split('\n').filter(p => p.trim());
});

const estimateReadTime = computed(() => {
  if (!story.value?.content) return 0;
  const wordCount = story.value.content.length;
  return Math.max(1, Math.ceil(wordCount / 200));
});

onMounted(async () => {
  const token = route.params.token as string;

  if (!token) {
    modalContent.value = '无效的分享链接';
    showModal.value = true;
    return;
  }

  isLoading.value = true;
  try {
    const result = await storyStore.getSharedStory(token);
    story.value = {
      id: result.story?.id || result.id,
      title: result.story?.title || result.title || '无标题',
      content: result.story?.content || result.content || '',
      authorName: result.story?.user?.name || result.authorName || '匿名用户',
      createdAt: result.story?.created_at || result.createdAt || new Date().toISOString(),
      viewCount: result.view_count || 0,
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : '加载故事失败';
    modalContent.value = message;
    showModal.value = true;
  } finally {
    isLoading.value = false;
  }
});

function handleShare(platform: string) {
  if (!story.value) return;

  const shareUrl = window.location.href;
  const shareText = `阅读故事：${story.value.title}`;

  const urls: Record<string, string> = {
    wechat: `weixin://dl/business/?t=${encodeURIComponent(shareText)}&link=${encodeURIComponent(shareUrl)}`,
    qq: `mqqapi://share/to_qzone?url=${encodeURIComponent(shareUrl)}&title=${encodeURIComponent(shareText)}`,
    weibo: `https://service.weibo.com/share/share.php?url=${encodeURIComponent(shareUrl)}&title=${encodeURIComponent(shareText)}`,
  };

  if (urls[platform]) {
    window.open(urls[platform], '_blank');
  }
}

function handleCreateStory() {
  router.push('/login');
}

function handleBack() {
  router.push('/');
}

function handleModalConfirm() {
  showModal.value = false;
  if (!story.value) {
    router.push('/');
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

.view-container {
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
  text-align: center;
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
  justify-content: center;
  gap: 8px;
  font-size: 14px;
  color: var(--text-secondary, #888888);
}

.meta-author {
  font-weight: 500;
  color: var(--color-primary, #D4663D);
}

.meta-separator {
  opacity: 0.5;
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
  justify-content: center;
  gap: 48px;
  padding: 20px;
  background: rgba(212, 102, 61, 0.05);
  border-radius: 4px;
}

.stat-item {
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

.share-actions {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  padding: 24px;
  background: #FFFFFF;
  border: 1px solid var(--border-light, #E8E0D5);
  border-radius: 4px;
}

.share-hint {
  font-size: 14px;
  color: var(--text-secondary, #888888);
  margin: 0;
}

.share-buttons {
  display: flex;
  gap: 16px;
}

.share-button {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 16px 24px;
  background: transparent;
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

.cta-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  padding: 32px;
  text-align: center;
}

.cta-text {
  font-size: 16px;
  color: var(--text-secondary, #888888);
  margin: 0;
}

.cta-button {
  padding: 14px 48px;
  background: var(--color-primary, #D4663D);
  border: 1px solid var(--color-primary, #D4663D);
  color: var(--bg-main, #FEF9F3);
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  border-radius: 2px;
}

.cta-button:hover {
  background: transparent;
  color: var(--color-primary, #D4663D);
}

.empty-state {
  text-align: center;
  padding: 80px 20px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  align-items: center;
}

.empty-icon {
  font-size: 64px;
  margin-bottom: 8px;
}

.empty-text {
  font-size: 18px;
  font-weight: 600;
  color: var(--text-primary, #3D3D3D);
  margin: 0;
}

.empty-subtext {
  font-size: 14px;
  color: var(--text-secondary, #888888);
  margin: 0 0 16px 0;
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

  .view-container {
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

  .share-buttons {
    gap: 12px;
  }

  .share-button {
    padding: 12px 16px;
  }

  .cta-button {
    width: 100%;
  }
}
</style>
