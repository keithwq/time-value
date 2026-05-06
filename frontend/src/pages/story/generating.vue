<template>
  <div class="page-wrapper">
    <!-- Header -->
    <Header
      title="记录进度"
      :showBack="true"
      @back="handleBack"
    />

    <!-- Main Content with Sidebar -->
    <main class="page-content">
      <!-- Sidebar: Phase Progress -->
      <aside class="sidebar">
        <div class="sidebar-title">进度</div>
        <PhaseCard
          v-for="phase in phases"
          :key="phase.id"
          :phase="phase"
          :completed="getPhaseCompleted(phase.id)"
          :total="phase.themeIds.length"
          :is-active="isPhaseActive(phase.id)"
        />
      </aside>

      <!-- Main: Questionnaire & Fragment -->
      <div class="main-content">
        <div class="generating-container">
          <!-- Loading Animation -->
          <div class="loading-animation">
            <div class="spinner">
              <div class="spinner-ring"></div>
              <div class="spinner-ring"></div>
              <div class="spinner-ring"></div>
            </div>
          </div>

          <!-- Progress Section -->
          <div class="progress-section">
            <div class="progress-bar">
              <div class="progress-fill" :style="{ width: progress + '%' }"></div>
            </div>
            <p class="progress-text">{{ progress }}%</p>
          </div>

          <!-- Status Text -->
          <div class="status-section">
            <h2 class="status-title">正在生成您的故事</h2>
            <p class="status-description">{{ currentStatus }}</p>
          </div>

          <!-- Tips -->
          <div class="tips-section">
            <p class="tip-text">💡 {{ currentTip }}</p>
          </div>

          <!-- Phase Pagination (when generation is complete) -->
          <div v-if="isComplete" class="phase-pagination">
            <div class="phase-header">
              <h3 class="phase-title">{{ currentPhase.name }}</h3>
              <p class="phase-description">{{ currentPhase.description }}</p>
            </div>

            <!-- Story Fragments for Current Phase -->
            <div class="phase-fragments">
              <StoryFragmentCard
                v-for="themeId in currentPhase.themeIds"
                :key="themeId"
                :fragment="storyFragments[themeId]"
              />
            </div>

            <!-- Phase Navigation -->
            <div class="phase-nav">
              <button
                class="phase-nav-button prev-button"
                :disabled="currentPhaseIndex === 0"
                @click="handlePrevPhase"
              >
                ← 上一阶段
              </button>

              <div class="phase-indicator">
                <span class="phase-count">{{ currentPhaseIndex + 1 }} / {{ phases.length }}</span>
              </div>

              <button
                class="phase-nav-button next-button"
                :disabled="currentPhaseIndex === phases.length - 1"
                @click="handleNextPhase"
              >
                下一阶段 →
              </button>
            </div>
          </div>

          <!-- Current Fragment (during generation) -->
          <StoryFragmentCard v-else :fragment="currentFragment" />

          <!-- Error Message -->
          <p v-if="error" class="error-message">{{ error }}</p>

          <!-- Action Buttons -->
          <div class="action-buttons">
            <button
              class="back-to-questionnaire-button"
              @click="handleBackToQuestionnaire"
            >
              继续答题
            </button>
            <button
              v-if="!isComplete"
              class="cancel-button"
              @click="handleCancel"
            >
              取消生成
            </button>
          </div>
        </div>
      </div>
    </main>

    <!-- Milestone Modal -->
    <MilestoneModal
      :visible="showMilestone"
      :milestone="currentMilestone"
      :completed-count="answeredCount"
      :total-count="totalCount"
      :fragment-count="Object.keys(storyFragments).length"
      @close="handleMilestoneClose"
    />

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
import { ref, computed, onMounted, onUnmounted, watch } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import Header from '@/components/common/Header.vue';
import Modal from '@/components/common/Modal.vue';
import PhaseCard from '@/components/story/PhaseCard.vue';
import StoryFragmentCard from '@/components/story/StoryFragmentCard.vue';
import MilestoneModal from '@/components/story/MilestoneModal.vue';
import { useStoryStore } from '@/stores/story';
import { useAuthStore } from '@/stores/auth';
import { useQuestionnaireStore } from '@/stores/questionnaire';

const router = useRouter();
const route = useRoute();
const storyStore = useStoryStore();
const authStore = useAuthStore();
const questionnaireStore = useQuestionnaireStore();

const progress = ref(0);
const error = ref('');
const showModal = ref(false);
const modalContent = ref('');
const isComplete = ref(false);
let progressInterval: ReturnType<typeof setInterval> | null = null;
let timeoutTimer: ReturnType<typeof setTimeout> | null = null;
const GENERATION_TIMEOUT = 300000; // 5 minutes timeout

// ✨ 新增：里程碑相关
const showMilestone = ref(false);
const currentMilestoneIndex = ref(-1);

// ✨ 新增：阶段翻页
const currentPhaseIndex = ref(0);

const milestones = [
  {
    id: 'opening-complete',
    title: '开篇已成',
    description: '您的故事开始了。我们已经记录下您是谁、您来自哪里。',
    icon: '📖',
    triggerAt: 5,
  },
  {
    id: 'journey-complete',
    title: '来时路已记',
    description: '您的学习、成长、挑战、成就——这些都是您故事中最精彩的部分。',
    icon: '🛤️',
    triggerAt: 12,
  },
  {
    id: 'present-complete',
    title: '当下已述',
    description: '您现在的状态、您的传承想法、您的身份认同——这些定义了您是谁。',
    icon: '🌟',
    triggerAt: 16,
  },
  {
    id: 'blessing-complete',
    title: '寄语已言',
    description: '您的故事完整了。现在，让我们把它生成成一篇完整的故事。',
    icon: '✨',
    triggerAt: 18,
  },
];

type Milestone = typeof milestones[number];

const currentMilestone = computed<Milestone | null>(() => {
  return currentMilestoneIndex.value >= 0 ? milestones[currentMilestoneIndex.value] : null;
});

// ✨ 新增：阶段定义
const phases = [
  {
    id: 'opening',
    name: '开篇',
    description: '介绍人物、背景、来源',
    themeIds: ['t1', 't2', 't3', 't4', 't5'],
  },
  {
    id: 'journey',
    name: '来时路',
    description: '学习、成长、挑战、成就',
    themeIds: ['t6', 't7', 't8', 't9', 't10', 't11', 't12'],
  },
  {
    id: 'present',
    name: '当下',
    description: '现状、传承、身份认同',
    themeIds: ['t13', 't14', 't15', 't16'],
  },
  {
    id: 'blessing',
    name: '寄语',
    description: '总结、遗产、对后人的期许',
    themeIds: ['t17', 't18'],
  },
];

const currentStatus = computed(() => {
  if (progress.value < 20) return '正在分析您的回答...';
  if (progress.value < 40) return '正在构思故事框架...';
  if (progress.value < 60) return '正在撰写故事内容...';
  if (progress.value < 80) return '正在润色语言表达...';
  if (progress.value < 100) return '正在完成最后修饰...';
  return '故事生成完成！';
});

const tips = [
  '您的故事正在被精心记录...',
  '每一段经历都值得被铭记',
  '您的人生故事独一无二',
  '这些回忆将被永久保存',
  '感谢您分享这些珍贵的故事',
];

const currentTip = computed(() => {
  const index = Math.floor(progress.value / 20) % tips.length;
  return tips[index];
});

// ✨ 新增：从store获取数据
const storyFragments = computed(() => questionnaireStore.storyFragments);
const answeredCount = computed(() => questionnaireStore.answeredCount);
const totalCount = computed(() => questionnaireStore.totalCount);

const currentFragment = computed(() => {
  // 获取最新生成的片段
  const fragments = Object.values(storyFragments.value);
  return fragments.length > 0 ? fragments[fragments.length - 1] : null;
});

// ✨ 新增：获取当前阶段
const currentPhase = computed(() => {
  return phases[currentPhaseIndex.value] || phases[0];
});

// ✨ 新增：计算阶段完成数
function getPhaseCompleted(phaseId: string): number {
  const phase = phases.find(p => p.id === phaseId);
  if (!phase) return 0;
  return phase.themeIds.filter(themeId => storyFragments.value[themeId]).length;
}

function isPhaseActive(phaseId: string): boolean {
  const phase = phases.find(p => p.id === phaseId);
  if (!phase) return false;
  const completed = getPhaseCompleted(phaseId);
  return completed > 0 && completed < phase.themeIds.length;
}

// ✨ 新增：监听答题进度，触发里程碑
watch(answeredCount, (newCount) => {
  for (let i = 0; i < milestones.length; i++) {
    if (newCount === milestones[i].triggerAt && currentMilestoneIndex.value < i) {
      currentMilestoneIndex.value = i;
      showMilestone.value = true;
    }
  }
});

function handleMilestoneClose() {
  showMilestone.value = false;
}

// ✨ 新增：阶段翻页函数
function handleNextPhase() {
  if (currentPhaseIndex.value < phases.length - 1) {
    currentPhaseIndex.value++;
  }
}

function handlePrevPhase() {
  if (currentPhaseIndex.value > 0) {
    currentPhaseIndex.value--;
  }
}

onMounted(() => {
  if (!authStore.isAuthenticated) {
    router.push('/login');
    return;
  }

  const answerId = route.query.answerId as string;
  if (!answerId) {
    error.value = '缺少问卷答案ID';
    return;
  }

  // ✨ 新增：设置当前答案ID
  questionnaireStore.currentAnswerId = parseInt(answerId, 10);

  startProgressSimulation();
  generateStory(parseInt(answerId, 10));

  // Set timeout for generation
  timeoutTimer = setTimeout(() => {
    if (!isComplete.value) {
      handleGenerationTimeout();
    }
  }, GENERATION_TIMEOUT);
});

onUnmounted(() => {
  if (progressInterval) {
    clearInterval(progressInterval);
  }
  if (timeoutTimer) {
    clearTimeout(timeoutTimer);
  }
});

function startProgressSimulation() {
  progressInterval = setInterval(() => {
    if (progress.value < 90 && !isComplete.value) {
      // Random increment between 1-5
      const increment = Math.floor(Math.random() * 5) + 1;
      progress.value = Math.min(90, progress.value + increment);
    }
  }, 1000);
}

async function generateStory(answerId: number) {
  try {
    const story = await storyStore.generateStory(answerId);
    progress.value = 100;
    isComplete.value = true;

    if (timeoutTimer) {
      clearTimeout(timeoutTimer);
    }

    // Wait a moment before redirecting
    setTimeout(() => {
      router.push(`/result/${story.id}`);
    }, 1000);
  } catch (err) {
    if (progressInterval) {
      clearInterval(progressInterval);
    }
    if (timeoutTimer) {
      clearTimeout(timeoutTimer);
    }
    const message = err instanceof Error ? err.message : '生成故事失败';
    error.value = message;
  }
}

function handleGenerationTimeout() {
  if (progressInterval) {
    clearInterval(progressInterval);
    progressInterval = null;
  }
  if (timeoutTimer) {
    clearTimeout(timeoutTimer);
    timeoutTimer = null;
  }
  error.value = '生成超时，请重试';
  isComplete.value = true;
}

function handleCancel() {
  if (progressInterval) {
    clearInterval(progressInterval);
  }
  modalContent.value = '确定要取消生成吗？已进行的进度将不会保存。';
  showModal.value = true;
}

function handleBackToQuestionnaire() {
  const answerId = questionnaireStore.currentAnswerId;
  if (answerId) {
    router.push(`/questionnaire?answerId=${answerId}`);
  } else {
    router.push('/questionnaire');
  }
}

function handleBack() {
  if (!isComplete.value && progress.value < 100) {
    modalContent.value = '确定要退出吗？生成将被取消。';
    showModal.value = true;
  } else {
    router.back();
  }
}

function handleModalConfirm() {
  showModal.value = false;
  if (progress.value < 100) {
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
  display: flex;
  gap: 24px;
  max-width: 1400px;
  margin: 0 auto;
  width: 100%;
}

.sidebar {
  width: 280px;
  flex-shrink: 0;
}

.sidebar-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-secondary, #888888);
  margin-bottom: 16px;
  text-transform: uppercase;
  letter-spacing: 0.06em;
}

.main-content {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}

.generating-container {
  max-width: 500px;
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 32px;
  text-align: center;
}

.loading-animation {
  position: relative;
  width: 80px;
  height: 80px;
}

.spinner {
  position: relative;
  width: 100%;
  height: 100%;
}

.spinner-ring {
  position: absolute;
  border: 3px solid transparent;
  border-top-color: var(--color-primary, #D4663D);
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

.spinner-ring:nth-child(1) {
  width: 100%;
  height: 100%;
  top: 0;
  left: 0;
  animation-duration: 1s;
}

.spinner-ring:nth-child(2) {
  width: 70%;
  height: 70%;
  top: 15%;
  left: 15%;
  animation-duration: 0.8s;
  animation-direction: reverse;
}

.spinner-ring:nth-child(3) {
  width: 40%;
  height: 40%;
  top: 30%;
  left: 30%;
  animation-duration: 0.6s;
}

@keyframes spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

.progress-section {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.progress-bar {
  width: 100%;
  height: 8px;
  background: var(--border-light, #E8E0D5);
  border-radius: 4px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: var(--color-primary, #D4663D);
  transition: width 0.3s ease;
  border-radius: 4px;
}

.progress-text {
  font-size: 24px;
  font-weight: 600;
  color: var(--color-primary, #D4663D);
  margin: 0;
}

.status-section {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.status-title {
  font-family: var(--serif, 'Noto Serif SC', serif);
  font-size: 20px;
  font-weight: 600;
  color: var(--text-primary, #3D3D3D);
  margin: 0;
}

.status-description {
  font-size: 14px;
  color: var(--text-secondary, #888888);
  margin: 0;
}

.tips-section {
  padding: 16px 20px;
  background: rgba(212, 102, 61, 0.05);
  border-radius: 4px;
  max-width: 100%;
}

.tip-text {
  font-size: 14px;
  color: var(--text-secondary, #888888);
  margin: 0;
  line-height: 1.6;
}

.error-message {
  font-size: 14px;
  color: #E74C3C;
  margin: 0;
  padding: 12px 16px;
  background: rgba(231, 76, 60, 0.05);
  border-radius: 4px;
}

.action-buttons {
  display: flex;
  gap: 12px;
  width: 100%;
  flex-wrap: wrap;
}

.back-to-questionnaire-button {
  flex: 1;
  padding: 12px 32px;
  background: var(--color-primary, #D4663D);
  color: #FFFFFF;
  border: 1px solid var(--color-primary, #D4663D);
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  border-radius: 2px;
  min-height: 44px;
}

.back-to-questionnaire-button:hover {
  background: transparent;
  color: var(--color-primary, #D4663D);
}

.cancel-button {
  flex: 1;
  padding: 12px 32px;
  background: transparent;
  border: 1px solid var(--border-light, #E8E0D5);
  color: var(--text-secondary, #888888);
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  border-radius: 2px;
  min-height: 44px;
}

.cancel-button:hover {
  border-color: #E74C3C;
  color: #E74C3C;
}

/* ✨ 新增：阶段翻页样式 */
.phase-pagination {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.phase-header {
  text-align: center;
}

.phase-title {
  font-family: var(--serif, 'Noto Serif SC', serif);
  font-size: 24px;
  font-weight: 600;
  color: var(--text-primary, #3D3D3D);
  margin: 0 0 8px 0;
}

.phase-description {
  font-size: 14px;
  color: var(--text-secondary, #888888);
  margin: 0;
  line-height: 1.6;
}

.phase-fragments {
  display: flex;
  flex-direction: column;
  gap: 16px;
  max-height: 500px;
  overflow-y: auto;
  padding: 16px;
  background: rgba(212, 102, 61, 0.02);
  border-radius: 8px;
}

.phase-nav {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding-top: 16px;
  border-top: 1px solid var(--border-light, #E8E0D5);
}

.phase-nav-button {
  flex: 1;
  padding: 12px 16px;
  background: #FFFFFF;
  border: 1px solid var(--border-light, #E8E0D5);
  color: var(--text-primary, #3D3D3D);
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  border-radius: 4px;
  transition: all 0.3s ease;
  min-height: 44px;
}

.phase-nav-button:hover:not(:disabled) {
  border-color: var(--color-primary, #D4663D);
  color: var(--color-primary, #D4663D);
}

.phase-nav-button:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.phase-indicator {
  flex: 0 0 auto;
  padding: 0 12px;
}

.phase-count {
  font-size: 12px;
  font-weight: 600;
  color: var(--color-primary, #D4663D);
  background: rgba(212, 102, 61, 0.1);
  padding: 4px 8px;
  border-radius: 3px;
  white-space: nowrap;
}

@media (max-width: 1024px) {
  .page-content {
    flex-direction: column;
    gap: 16px;
  }

  .sidebar {
    width: 100%;
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 12px;
  }

  .sidebar-title {
    grid-column: 1 / -1;
  }
}

@media (max-width: 480px) {
  .page-content {
    padding: 16px 16px;
  }

  .generating-container {
    gap: 24px;
  }

  .loading-animation {
    width: 60px;
    height: 60px;
  }

  .status-title {
    font-size: 18px;
  }

  .sidebar {
    display: none;
  }

  .phase-title {
    font-size: 20px;
  }

  .phase-fragments {
    max-height: 400px;
    padding: 12px;
  }

  .phase-nav {
    flex-direction: column;
    gap: 8px;
  }

  .phase-nav-button {
    font-size: 13px;
    padding: 10px 12px;
  }
}
</style>
