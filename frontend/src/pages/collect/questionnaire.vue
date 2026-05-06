<template>
  <div class="questionnaire-page">
    <div class="questionnaire-header">
      <button class="back-btn" @click="handleBack">
        <span class="back-icon">←</span>
        <span>返回</span>
      </button>
      <h1 class="questionnaire-title">口述采访</h1>
      <div class="progress-info">{{ store.answeredCount }}/{{ store.totalCount }}</div>
    </div>

    <div class="progress-bar-container">
      <div class="progress-bar" :style="{ width: store.progress + '%' }"></div>
    </div>

    <div class="questionnaire-content">
      <aside class="side-panel">
        <div class="interviewer-banner">
          <div class="interviewer-badge">{{ interviewer.icon }}</div>
          <div class="interviewer-copy">
            <p class="interviewer-name">{{ interviewer.name }}</p>
            <p class="interviewer-intro">{{ interviewer.intro }}</p>
            <p class="interviewer-detail">{{ interviewer.introDetail }}</p>
          </div>
        </div>

        <div class="interviewer-choice-card" aria-label="选择采访人">
          <p class="interviewer-choice-kicker">今天谁陪您聊</p>
          <div class="interviewer-choice-list">
            <button
              v-for="profile in interviewerProfiles"
              :key="profile.id"
              class="interviewer-choice-button"
              :class="{ active: profile.id === store.interviewerId }"
              type="button"
              @click="selectInterviewer(profile.id)"
            >
              <span class="choice-icon">{{ profile.icon }}</span>
              <span class="choice-main">
                <span class="choice-name">{{ profile.name }}</span>
                <span class="choice-style">{{ profile.style }}</span>
              </span>
            </button>
          </div>
        </div>

        <div class="stage-preview-card">
          <div class="stage-preview-header">
            <div>
              <p class="stage-preview-kicker">阶段性成果</p>
              <h2 class="stage-preview-title">刚才聊出的内容，会先放在这里</h2>
            </div>
            <button class="stage-preview-toggle" @click="openStageDrawer">
              看看现在写出了什么
            </button>
          </div>

          <div class="stage-preview-body">
            <p v-if="store.stagePreviewItems.length === 0" class="stage-preview-empty">
              现在还只是刚开头。您说下第一点以后，我会先替您放在这里。
            </p>
            <div
              v-for="item in store.stagePreviewItems"
              :key="item.id"
              class="stage-preview-item"
            >
              <span class="stage-preview-item-title">{{ item.title }}</span>
              <span class="stage-preview-item-text">{{ item.text }}</span>
            </div>
          </div>
        </div>
      </aside>

      <main class="chat-panel">
        <div v-if="store.resumeNotice" class="resume-notice">
          {{ store.resumeNotice }}
        </div>

        <div class="theme-card" v-if="currentTheme">
          <span class="theme-icon">{{ currentTheme.icon }}</span>
          <div class="theme-copy">
            <p class="theme-kicker">当前主题</p>
            <h2 class="theme-title">{{ currentTheme.theme }}</h2>
            <p class="theme-description">{{ currentTheme.description }}</p>
          </div>
        </div>

        <div class="chat-stream">
          <article
            v-for="message in store.messages"
            :key="message.id"
            class="chat-bubble"
            :class="[`role-${message.role}`, `kind-${message.kind}`]"
          >
            <p class="bubble-text">{{ message.text }}</p>
          </article>
        </div>

        <div v-if="currentQuestion" class="composer-card">
          <div class="current-question">
            <p class="current-question-kicker">现在聊这一步</p>
            <h3 class="current-question-title">{{ currentQuestion.content }}</h3>
            <p v-if="currentQuestion.hint" class="current-question-hint">{{ currentQuestion.hint }}</p>
          </div>

          <NestedQuestion
            :question="currentQuestion"
            :answer="editableAnswer"
            @update="handleAnswerUpdate"
          />

          <p class="encouragement-text">{{ encouragementMessage }}</p>
          <p class="encouragement-subtext">{{ interviewer.leaveFriendlyTemplate(store.answeredCount) }}</p>

          <div class="theme-actions">
            <button
              v-if="store.canGoPrevious"
              class="action-btn secondary-btn"
              @click="store.goToPreviousQuestion()"
            >
              回到刚才那段
            </button>
            <button
              class="action-btn primary-btn"
              :disabled="submitting || !hasCurrentAnswer"
              @click="submitCurrentAnswer"
            >
              {{ submitting ? '整理中...' : store.isLastTheme ? '先整理成文' : '聊好了，继续' }}
            </button>
          </div>
        </div>

        <p v-if="errorMessage" class="error-message">{{ errorMessage }}</p>
      </main>
    </div>

    <Modal
      :visible="showLeaveModal"
      title="先休息也没关系"
      :content="leaveModalContent"
      confirmText="保存并先离开"
      cancelText="继续聊一会儿"
      :showCancel="true"
      @confirm="confirmLeave"
      @cancel="cancelLeave"
      @update:visible="showLeaveModal = $event"
    />

    <div
      v-if="showStageDrawer"
      class="stage-drawer-overlay"
      @click="showStageDrawer = false"
    >
      <div class="stage-drawer" @click.stop>
        <div class="stage-drawer-header">
          <div>
            <p class="stage-drawer-kicker">阶段性成果</p>
            <h2 class="stage-drawer-title">先看看已经写出的样子</h2>
          </div>
          <button class="stage-drawer-close" type="button" @click="showStageDrawer = false">
            先放回去
          </button>
        </div>

        <div class="stage-drawer-body">
          <div v-if="store.stagePreviewItems.length > 0" class="stage-sample-card">
            <p class="stage-sample-label">DeepSeek 已经先替您写了一小段</p>
            <p v-if="store.isGeneratingStageSample" class="stage-sample-loading">
              正在把刚才聊出的内容写成一小段，稍等一下就好。
            </p>
            <p v-else-if="store.stageSampleError" class="stage-sample-error">
              {{ store.stageSampleError }}
            </p>
            <p v-else class="stage-sample-text">{{ store.stageSampleText }}</p>
          </div>

          <p v-if="store.stagePreviewItems.length === 0" class="stage-preview-empty">
            现在还只是刚开头。等您说下第一点，我就会先替您放在这里。
          </p>
          <div
            v-for="item in store.stagePreviewItems"
            :key="`drawer_${item.id}`"
            class="stage-preview-item"
          >
            <span class="stage-preview-item-title">{{ item.title }}</span>
            <span class="stage-preview-item-text">{{ item.text }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { onBeforeRouteLeave, useRoute, useRouter } from 'vue-router';
import NestedQuestion from '@/components/question/NestedQuestion.vue';
import Modal from '@/components/common/Modal.vue';
import { interviewerProfiles } from '@/config/interviewers';
import { useQuestionnaireStore } from '@/stores/questionnaire';

const router = useRouter();
const route = useRoute();
const store = useQuestionnaireStore();

const editableAnswer = ref<any>({
  selectedOptions: [],
  customValue: '',
  textDetail: '',
  nestedAnswers: {},
});
const showLeaveModal = ref(false);
const showStageDrawer = ref(false);
const pendingRoute = ref<string | null>(null);
const allowRouteLeave = ref(false);
const submitting = ref(false);
const errorMessage = ref('');
let beforeUnloadHandler: ((event: BeforeUnloadEvent) => void) | null = null;

const interviewer = computed(() => store.interviewer);
const currentTheme = computed(() => store.currentTheme);
const currentQuestion = computed(() => store.currentQuestion);

const encouragementMessage = computed(() => {
  const count = store.answeredCount;
  const messages = interviewer.value.encouragementMessages;

  if (count <= 0) return messages[0];
  if (count <= 3) return messages[1];
  if (count <= 8) return messages[2];
  if (count <= 12) return messages[3];
  if (count <= 16) return messages[4];
  return messages[5];
});

const leaveModalContent = computed(() => {
  return interviewer.value.leaveModalTemplate(store.answeredCount);
});

const hasCurrentAnswer = computed(() => {
  const answer = editableAnswer.value;
  if (!answer) {
    return false;
  }

  return Boolean(
    (Array.isArray(answer.selectedOptions) && answer.selectedOptions.length > 0)
      || String(answer.customValue || '').trim()
      || String(answer.textDetail || '').trim()
      || Object.values(answer.nestedAnswers || {}).some((child: any) =>
        Boolean(
          (Array.isArray(child?.selectedOptions) && child.selectedOptions.length > 0)
            || String(child?.customValue || '').trim()
            || String(child?.textDetail || '').trim()
        )
      )
  );
});

watch(
  () => store.currentAnswer,
  (value) => {
    editableAnswer.value = JSON.parse(JSON.stringify(value));
  },
  { immediate: true, deep: true }
);

function handleAnswerUpdate(value: any) {
  editableAnswer.value = value;
  store.updateCurrentAnswer(value);
}

function selectInterviewer(id: string) {
  if (id === store.interviewerId) {
    return;
  }

  store.setInterviewer(id);
  router.replace({
    path: route.path,
    query: {
      ...route.query,
      interviewerId: id,
    },
  });
}

async function submitCurrentAnswer() {
  if (submitting.value || !hasCurrentAnswer.value) {
    return;
  }

  submitting.value = true;
  errorMessage.value = '';

  try {
    const result = await store.submitCurrentAnswer();
    editableAnswer.value = JSON.parse(JSON.stringify(store.currentAnswer));

    if (result.completed && result.answerId) {
      allowRouteLeave.value = true;
      router.push(`/generating?answerId=${result.answerId}`);
    } else if (store.currentAnswerId && currentTheme.value?.id) {
      await store.generateStoryFragmentAsync(store.currentAnswerId, currentTheme.value.id);
    }
  } catch (error: any) {
    errorMessage.value = error.message || '提交失败';
  } finally {
    submitting.value = false;
  }
}

async function openStageDrawer() {
  showStageDrawer.value = true;
  await store.refreshStageSample();
}

function handleBack() {
  if (store.answeredCount <= 0) {
    allowRouteLeave.value = true;
    router.push('/interviewer-select');
    return;
  }

  pendingRoute.value = '/interviewer-select';
  showLeaveModal.value = true;
}

function confirmLeave() {
  store.persistDraft();
  allowRouteLeave.value = true;
  const target = pendingRoute.value || '/interviewer-select';
  pendingRoute.value = null;
  showLeaveModal.value = false;
  router.push(target);
}

function cancelLeave() {
  pendingRoute.value = null;
  showLeaveModal.value = false;
}

function setupBeforeUnloadReminder() {
  beforeUnloadHandler = (event: BeforeUnloadEvent) => {
    if (allowRouteLeave.value || store.answeredCount <= 0) {
      return;
    }

    store.persistDraft();
    event.preventDefault();
    event.returnValue = '';
  };

  window.addEventListener('beforeunload', beforeUnloadHandler);
}

onMounted(async () => {
  try {
    const interviewerId = typeof route.query.interviewerId === 'string'
      ? route.query.interviewerId
      : undefined;
    await store.initialize(interviewerId);
    setupBeforeUnloadReminder();
  } catch (error: any) {
    errorMessage.value = error.message || '加载采访失败';
  }
});

onBeforeUnmount(() => {
  store.stopAutoSave();
  if (beforeUnloadHandler) {
    window.removeEventListener('beforeunload', beforeUnloadHandler);
    beforeUnloadHandler = null;
  }
});

onBeforeRouteLeave((to) => {
  if (allowRouteLeave.value || store.answeredCount <= 0) {
    return true;
  }

  pendingRoute.value = to.fullPath;
  showLeaveModal.value = true;
  return false;
});
</script>

<style scoped>
.questionnaire-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #fef9f3 0%, #f5e6d3 100%);
  padding-bottom: 40px;
}

.questionnaire-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  background: #ffffff;
  border-bottom: 1px solid #e8e0d5;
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
  color: #3d3d3d;
  font-size: 15px;
  cursor: pointer;
  padding: 8px 12px;
  border-radius: 4px;
}

.back-btn:hover {
  background: #f5f5f5;
}

.back-icon {
  font-size: 18px;
}

.questionnaire-title {
  font-family: 'Noto Serif SC', serif;
  font-size: 20px;
  font-weight: 600;
  color: #3d3d3d;
  margin: 0;
}

.progress-info {
  font-size: 14px;
  color: #888888;
  font-weight: 500;
}

.progress-bar-container {
  height: 4px;
  background: #e8e0d5;
}

.progress-bar {
  height: 100%;
  background: linear-gradient(90deg, #d4663d 0%, #e8824d 100%);
  transition: width 0.3s ease;
}

.questionnaire-content {
  max-width: 1400px;
  margin: 0 auto;
  padding: 28px 20px;
  display: grid;
  grid-template-columns: 360px minmax(0, 1fr);
  gap: 24px;
}

.side-panel,
.chat-panel {
  min-width: 0;
}

.interviewer-banner,
.interviewer-choice-card,
.stage-preview-card,
.theme-card,
.composer-card,
.resume-notice {
  background: #ffffff;
  border-radius: 16px;
  border: 1px solid #ead7bf;
  box-shadow: 0 6px 18px rgba(92, 60, 29, 0.06);
}

.interviewer-banner {
  display: flex;
  gap: 16px;
  align-items: flex-start;
  padding: 18px;
  margin-bottom: 18px;
}

.interviewer-badge {
  width: 52px;
  height: 52px;
  border-radius: 50%;
  background: #e6c7a5;
  color: #744726;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 22px;
  font-weight: 700;
  flex-shrink: 0;
}

.interviewer-name {
  margin: 0 0 6px 0;
  font-size: 16px;
  font-weight: 600;
  color: #7a4f31;
}

.interviewer-intro,
.interviewer-detail {
  margin: 0;
  font-size: 14px;
  line-height: 1.7;
  color: #67584d;
}

.interviewer-choice-card,
.stage-preview-card,
.theme-card,
.composer-card {
  padding: 18px;
}

.interviewer-choice-kicker,
.stage-preview-kicker,
.current-question-kicker,
.theme-kicker {
  margin: 0 0 8px 0;
  font-size: 13px;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: #a16b47;
  font-weight: 700;
}

.interviewer-choice-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.interviewer-choice-button {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  padding: 12px 14px;
  border-radius: 12px;
  border: 1px solid #e8e0d5;
  background: #fffaf5;
  cursor: pointer;
  text-align: left;
}

.interviewer-choice-button.active {
  border-color: #d4663d;
  background: #fff2e9;
}

.choice-icon {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: #f2e0cf;
  color: #8d5635;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  flex-shrink: 0;
}

.choice-main {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.choice-name {
  font-size: 15px;
  font-weight: 600;
  color: #3d3d3d;
}

.choice-style {
  font-size: 13px;
  color: #7e6e62;
}

.stage-preview-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 12px;
}

.stage-preview-title,
.stage-drawer-title,
.theme-title,
.current-question-title {
  margin: 0;
  font-family: 'Noto Serif SC', serif;
  color: #3d3d3d;
}

.stage-preview-title,
.stage-drawer-title {
  font-size: 20px;
}

.theme-title {
  font-size: 22px;
}

.current-question-title {
  font-size: 24px;
  line-height: 1.5;
}

.theme-description,
.current-question-hint {
  margin: 8px 0 0 0;
  font-size: 15px;
  line-height: 1.7;
  color: #6e6155;
}

.stage-preview-toggle,
.stage-drawer-close {
  border: none;
  background: #f7ebe0;
  color: #8c5a38;
  border-radius: 999px;
  padding: 10px 14px;
  cursor: pointer;
  font-size: 13px;
  font-weight: 600;
  flex-shrink: 0;
}

.stage-preview-body,
.stage-drawer-body {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.stage-preview-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 12px 14px;
  border-radius: 12px;
  background: #fff8f2;
}

.stage-preview-item-title {
  font-size: 13px;
  font-weight: 700;
  color: #8d5d39;
}

.stage-preview-item-text,
.stage-preview-empty,
.stage-sample-text,
.stage-sample-error,
.stage-sample-loading {
  font-size: 14px;
  line-height: 1.7;
  color: #5f554d;
}

.chat-stream {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 4px 0 20px;
}

.chat-bubble {
  max-width: min(680px, 100%);
  padding: 16px 18px;
  border-radius: 18px;
  line-height: 1.8;
  font-size: 18px;
  box-shadow: 0 8px 18px rgba(92, 60, 29, 0.06);
}

.role-interviewer {
  align-self: flex-start;
  background: #fffaf4;
  border: 1px solid #ead7bf;
  color: #40362e;
}

.role-user {
  align-self: flex-end;
  background: #d4663d;
  color: #ffffff;
}

.role-system {
  align-self: center;
  background: #f5efe8;
  color: #6f6257;
}

.kind-acknowledgement {
  background: #f8f1e7;
}

.bubble-text {
  margin: 0;
  white-space: pre-wrap;
}

.resume-notice {
  margin-bottom: 16px;
  padding: 16px 18px;
  color: #6b584c;
  font-size: 15px;
  line-height: 1.7;
}

.theme-card {
  display: flex;
  gap: 14px;
  align-items: flex-start;
  margin-bottom: 18px;
}

.theme-icon {
  width: 48px;
  height: 48px;
  border-radius: 14px;
  background: #f7e4cf;
  color: #8d5635;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  font-weight: 700;
  flex-shrink: 0;
}

.composer-card {
  margin-top: 8px;
}

.current-question {
  margin-bottom: 18px;
}

.encouragement-text,
.encouragement-subtext {
  margin: 0;
  color: #6f6257;
  line-height: 1.8;
}

.encouragement-text {
  margin-top: 8px;
  font-size: 15px;
  font-weight: 600;
}

.encouragement-subtext {
  margin-top: 6px;
  font-size: 14px;
}

.theme-actions {
  margin-top: 20px;
  display: flex;
  justify-content: space-between;
  gap: 12px;
}

.action-btn {
  min-height: 48px;
  padding: 0 24px;
  border-radius: 12px;
  border: none;
  cursor: pointer;
  font-size: 16px;
  font-weight: 600;
}

.secondary-btn {
  background: #f3ece4;
  color: #5f554d;
}

.primary-btn {
  background: #d4663d;
  color: #ffffff;
}

.primary-btn:disabled {
  background: #d7c5b8;
  cursor: not-allowed;
}

.error-message {
  margin-top: 16px;
  color: #c24730;
  font-size: 14px;
}

.stage-drawer-overlay {
  position: fixed;
  inset: 0;
  background: rgba(61, 45, 32, 0.35);
  display: flex;
  justify-content: flex-end;
  z-index: 300;
}

.stage-drawer {
  width: min(440px, 100%);
  height: 100%;
  background: #fffdf9;
  padding: 24px 20px;
  box-shadow: -18px 0 40px rgba(45, 28, 14, 0.14);
  overflow-y: auto;
}

.stage-drawer-header {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 18px;
}

.stage-sample-card {
  padding: 16px;
  border-radius: 14px;
  background: linear-gradient(135deg, #fff6ee 0%, #fff1e4 100%);
  border: 1px solid #f0d9c2;
}

.stage-sample-label {
  margin: 0 0 10px 0;
  font-size: 13px;
  font-weight: 700;
  color: #9b6039;
}

@media (max-width: 1024px) {
  .questionnaire-content {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .questionnaire-header {
    padding: 14px 16px;
  }

  .questionnaire-content {
    padding: 20px 14px;
  }

  .chat-bubble {
    font-size: 17px;
  }

  .current-question-title {
    font-size: 21px;
  }

  .theme-actions {
    flex-direction: column;
  }
}
</style>
