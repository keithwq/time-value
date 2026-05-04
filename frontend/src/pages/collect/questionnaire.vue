<template>
  <div class="questionnaire-page">
    <div class="questionnaire-header">
      <button class="back-btn" @click="handleBack">
        <span class="back-icon">←</span>
        <span>返回</span>
      </button>
      <h1 class="questionnaire-title">您的故事</h1>
      <div class="progress-info">{{ currentThemeIndex + 1 }}/{{ totalThemes }}</div>
    </div>

    <div class="progress-bar-container">
      <div class="progress-bar" :style="{ width: progressPercent + '%' }"></div>
    </div>

    <div class="questionnaire-content">
      <div class="interviewer-banner">
        <div class="interviewer-badge">{{ interviewer.icon }}</div>
        <div class="interviewer-copy">
          <p class="interviewer-name">{{ interviewer.name }}</p>
          <p class="interviewer-intro">{{ interviewer.intro }}</p>
          <p class="interviewer-detail">{{ interviewer.introDetail }}</p>
        </div>
      </div>

      <div class="interviewer-choice-card" aria-label="选择采访人">
        <div class="interviewer-choice-copy">
          <p class="interviewer-choice-kicker">今天谁陪您聊</p>
          <p class="interviewer-choice-note">
            四位问的事情一样，只是说话的方式不一样。您觉得谁听着舒服，就让谁陪您慢慢说。
          </p>
        </div>
        <div class="interviewer-choice-list">
          <button
            v-for="profile in interviewerProfiles"
            :key="profile.id"
            class="interviewer-choice-button"
            :class="{ active: profile.id === interviewerId }"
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

      <div v-if="resumeNotice" class="resume-notice">
        <p class="resume-title">上次聊到这里了</p>
        <p class="resume-text">{{ resumeNotice }}</p>
      </div>

      <div class="stage-preview-card">
        <div class="stage-preview-header">
          <div>
            <p class="stage-preview-kicker">您的阶段性成果</p>
            <h2 class="stage-preview-title">刚才聊出的内容，会先放在这里</h2>
            <p class="stage-preview-note">不用等全部聊完，想看时随时看一眼。</p>
          </div>
          <button class="stage-preview-toggle" @click="showStagePreview = !showStagePreview">
            {{ showStagePreview ? '先收起来' : '看看现在有了什么' }}
          </button>
        </div>
        <div v-if="showStagePreview" class="stage-preview-body">
          <p v-if="stagePreviewItems.length === 0" class="stage-preview-empty">
            现在还只是刚开头。您说下第一点以后，我会先替您放在这里，方便您随时回头看。
          </p>
          <div
            v-for="item in stagePreviewItems"
            :key="item.id"
            class="stage-preview-item"
          >
            <span class="stage-preview-item-title">{{ item.title }}</span>
            <span class="stage-preview-item-text">{{ item.text }}</span>
          </div>
        </div>
      </div>

      <div v-if="currentTheme" class="theme-card">
        <div class="theme-header">
          <span class="theme-icon">{{ currentTheme.icon }}</span>
          <div class="theme-info">
            <h2 class="theme-title">{{ currentTheme.theme }}</h2>
            <p class="theme-description">{{ currentTheme.description }}</p>
          </div>
        </div>

        <div class="theme-questions">
          <NestedQuestion
            v-if="currentQuestion"
            :question="currentQuestion"
            :answer="currentAnswer"
            @update="handleAnswerUpdate"
          />
        </div>

        <div v-if="acknowledgementMessage" class="acknowledgement-panel">
          <p class="acknowledgement-text">{{ acknowledgementMessage }}</p>
          <p class="acknowledgement-next">{{ continueMessage }}</p>
        </div>

        <div class="encouragement-panel">
          <p class="encouragement-text">{{ encouragementMessage }}</p>
          <p class="encouragement-subtext">{{ leaveFriendlyMessage }}</p>
        </div>

        <div class="theme-actions">
          <button
            v-if="canGoToPrevious"
            class="action-btn secondary-btn"
            @click="goToPreviousQuestion"
          >
            回到刚才那段
          </button>
          <button
            class="action-btn primary-btn"
            @click="goToNextQuestion"
          >
            {{ isLastQuestion ? '先整理成文' : '聊好了，继续' }}
          </button>
        </div>
      </div>

      <div v-if="isLoading" class="loading-overlay">
        <div class="loading-spinner"></div>
        <p>正在准备采访内容...</p>
      </div>

      <p v-if="errorMessage" class="error-message">{{ errorMessage }}</p>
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

    <button
      v-if="!showStageDrawer && !showLeaveModal"
      class="stage-floating-button"
      type="button"
      @click="openStageDrawer"
    >
      <span class="floating-button-title">看看写出的小样</span>
      <span class="floating-button-count">{{ stagePreviewItems.length }} 段</span>
    </button>

    <div
      v-if="showStageDrawer"
      class="stage-drawer-overlay"
      @click="showStageDrawer = false"
    >
      <div class="stage-drawer" @click.stop>
        <div class="stage-drawer-header">
          <div>
            <p class="stage-drawer-kicker">您的阶段性成果</p>
            <h2 class="stage-drawer-title">先看看已经写出的样子</h2>
          </div>
          <button class="stage-drawer-close" type="button" @click="showStageDrawer = false">
            先放回去
          </button>
        </div>

        <div class="stage-drawer-body">
          <p v-if="stagePreviewItems.length === 0" class="stage-preview-empty">
            现在还只是刚开头。等您说下第一点，我就会先替您放在这里，您随时都能回来看看。
          </p>
          <div v-else class="stage-sample-card">
            <p class="stage-sample-label">DeepSeek 已经先替您写了一小段</p>
            <p v-if="isGeneratingStageSample" class="stage-sample-loading">
              正在把刚才聊出的内容写成一小段，稍等一下就好。
            </p>
            <p v-else-if="stageSampleError" class="stage-sample-error">
              {{ stageSampleError }}
            </p>
            <p v-else class="stage-sample-text">{{ stageSampleText }}</p>
          </div>
          <p v-if="stagePreviewItems.length > 0" class="stage-source-title">
            这段小样来自刚才这些内容
          </p>
          <div
            v-for="item in stagePreviewItems"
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
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { onBeforeRouteLeave, useRoute, useRouter } from 'vue-router';
import Modal from '@/components/common/Modal.vue';
import NestedQuestion from '@/components/question/NestedQuestion.vue';
import {
  applyInterviewerVoice,
  defaultInterviewerId,
  getInterviewerProfile,
  interviewerProfiles,
} from '@/config/interviewers';
import type { NestedQuestion as QuestionType, ThemeQuestion } from '@/data/question-templates';
import * as api from '@/services/api';

const router = useRouter();
const route = useRoute();
const ANSWER_STORAGE_KEY = 'questionnaire_answers';
const SESSION_STORAGE_KEY = 'questionnaire_session_meta';
const interviewerId = ref<string>(defaultInterviewerId);
const questionnaireVersion = ref('');

const rawQuestions = ref<any[]>([]);
const questionTemplates = ref<ThemeQuestion[]>([]);
const currentThemeIndex = ref(0);
const currentQuestionIndex = ref(0);
const allAnswers = ref<Record<string, any>>({});
const isLoading = ref(false);
const errorMessage = ref('');
const resumeNotice = ref('');
const showLeaveModal = ref(false);
const showStagePreview = ref(true);
const showStageDrawer = ref(false);
const isGeneratingStageSample = ref(false);
const stageSampleText = ref('');
const stageSampleError = ref('');
const lastStageSampleKey = ref('');
const pendingRoute = ref<string | null>(null);
const allowRouteLeave = ref(false);
const questionHistory = ref<Array<{ themeIndex: number; questionIndex: number }>>([]);
let autoSaveTimer: ReturnType<typeof setInterval> | null = null;
let beforeUnloadHandler: ((event: BeforeUnloadEvent) => void) | null = null;

const interviewer = computed(() => getInterviewerProfile(interviewerId.value));

function convertDbQuestionToComponent(dbQuestion: any): QuestionType {
  const question: QuestionType = {
    id: dbQuestion.id,
    content: dbQuestion.content,
    hint: dbQuestion.hint,
    type: dbQuestion.answerMode === 'single'
      ? 'single'
      : dbQuestion.answerMode === 'multi'
        ? 'multi'
        : dbQuestion.answerMode === 'text'
          ? 'text'
          : 'hybrid',
    required: false,
    canSkip: dbQuestion.canSkip === true,
    maxLength: dbQuestion.maxLength || 2000,
    inputKind: dbQuestion.inputKind || 'long',
    placeholder: dbQuestion.placeholder || interviewer.value.textPlaceholder,
  };

  if (dbQuestion.options?.length) {
    question.options = dbQuestion.options.map((opt: any) => ({
      id: opt.id || opt.value,
      label: opt.label,
      value: opt.value,
      followUpQuestions: opt.followUpQuestions?.map((child: any) =>
        convertDbQuestionToComponent(child)
      ),
    }));
  }

  if (dbQuestion.followUpQuestions?.length) {
    question.followUpQuestions = dbQuestion.followUpQuestions.map((child: any) =>
      convertDbQuestionToComponent(child)
    );
  } else if (dbQuestion.followups && Object.keys(dbQuestion.followups).length > 0) {
    question.followUpQuestions = Object.values(dbQuestion.followups).map((followup: any) =>
      convertDbQuestionToComponent({
        ...followup,
        answerMode: followup.answerMode || 'text',
      })
    );
  }

  return question;
}

function createThemeDescription(dbQuestion: any, index: number): string {
  if (dbQuestion.description) {
    return dbQuestion.description;
  }

  if (dbQuestion.hint) {
    return dbQuestion.hint;
  }

  return `第 ${index + 1} 段采访，我们从这里继续。`;
}

function wrapQuestionsAsThemes(dbQuestions: any[]): ThemeQuestion[] {
  const baseThemes = dbQuestions.map((dbQuestion, index) => ({
    id: dbQuestion.id || `theme_${index + 1}`,
    theme: dbQuestion.title || `问题 ${index + 1}`,
    description: createThemeDescription(dbQuestion, index),
    icon: dbQuestion.icon || '记',
    questions: [convertDbQuestionToComponent(dbQuestion)],
  }));

  return applyInterviewerVoice(baseThemes, interviewerId.value);
}

function refreshInterviewerVoice() {
  questionTemplates.value = wrapQuestionsAsThemes(rawQuestions.value);
}

function selectInterviewer(id: string) {
  if (id === interviewerId.value) {
    return;
  }

  interviewerId.value = id;
  refreshInterviewerVoice();
  persistProgress();
  router.replace({
    path: route.path,
    query: {
      ...route.query,
      interviewerId: id,
    },
  });
}

const totalThemes = computed(() => questionTemplates.value.length);

const currentTheme = computed(() => {
  return questionTemplates.value[currentThemeIndex.value] || null;
});

const currentQuestion = computed<QuestionType | null>(() => {
  if (!currentTheme.value) {
    return null;
  }

  return currentTheme.value.questions[currentQuestionIndex.value] || null;
});

const currentAnswer = computed(() => {
  if (!currentQuestion.value) {
    return {};
  }

  const questionId = currentQuestion.value.id;
  if (!allAnswers.value[questionId]) {
    allAnswers.value[questionId] = {
      selectedOptions: [],
      customValue: '',
      textDetail: '',
      nestedAnswers: {},
    };
  }

  return allAnswers.value[questionId];
});

const answeredCount = computed(() => {
  return Object.values(allAnswers.value).filter(answer =>
    Boolean(
      answer?.customValue?.trim() ||
      answer?.textDetail?.trim() ||
      answer?.selectedOptions?.length > 0
    )
  ).length;
});

const progressPercent = computed(() => {
  return totalThemes.value > 0 ? (answeredCount.value / totalThemes.value) * 100 : 0;
});

const canGoToPrevious = computed(() => questionHistory.value.length > 0);

const isLastQuestion = computed(() => {
  return currentThemeIndex.value === totalThemes.value - 1 &&
    currentQuestionIndex.value === (currentTheme.value?.questions.length || 0) - 1;
});

const encouragementMessage = computed(() => {
  const messages = interviewer.value.encouragementMessages;

  if (answeredCount.value <= 0) {
    return messages[0];
  }
  if (answeredCount.value <= 3) {
    return messages[1];
  }
  if (answeredCount.value <= 8) {
    return messages[2];
  }
  if (answeredCount.value <= 12) {
    return messages[3];
  }
  if (answeredCount.value <= 16) {
    return messages[4];
  }
  return messages[5];
});

const leaveFriendlyMessage = computed(() => {
  return interviewer.value.leaveFriendlyTemplate(answeredCount.value);
});

const leaveModalContent = computed(() => {
  return interviewer.value.leaveModalTemplate(answeredCount.value);
});

const acknowledgementMessage = computed(() => {
  const summary = summarizeCurrentAnswer();
  return summary ? interviewer.value.acknowledgeTemplate(summary) : '';
});

const continueMessage = computed(() => {
  if (!acknowledgementMessage.value) {
    return '';
  }

  const hasFollowUp = Boolean(currentQuestion.value?.followUpQuestions?.length || findSelectedFollowUps().length);
  return interviewer.value.continueTemplate(hasFollowUp);
});

const stagePreviewItems = computed(() => {
  return questionTemplates.value
    .map(theme => {
      const question = theme.questions[0];
      const answer = allAnswers.value[question.id];
      const text = summarizeAnswerForPreview(question, answer);

      return text
        ? {
            id: question.id,
            title: theme.theme,
            text,
          }
        : null;
    })
    .filter(Boolean) as Array<{ id: string; title: string; text: string }>;
});

function handleAnswerUpdate(value: any) {
  if (currentQuestion.value) {
    allAnswers.value[currentQuestion.value.id] = value;
    persistProgress();
  }
}

function summarizeCurrentAnswer(): string {
  if (!currentQuestion.value) {
    return '';
  }

  const answer = currentAnswer.value;
  const labels = currentQuestion.value.options
    ?.filter(option => answer.selectedOptions?.includes(option.value))
    .map(option => option.label) || [];

  const snippets = [
    ...labels,
    answer.customValue?.trim(),
    answer.textDetail?.trim(),
  ].filter(Boolean);

  if (snippets.length === 0) {
    return '';
  }

  return String(snippets[0]).slice(0, 24);
}

function summarizeAnswerForPreview(question: QuestionType, rawAnswer: any): string {
  const answer = normalizeAnswer(rawAnswer);
  const labels = question.options
    ?.filter(option => answer.selectedOptions.includes(option.value))
    .map(option => option.label) || [];

  const nestedText = Object.values(answer.nestedAnswers || {})
    .map((nested: any) => [
      nested?.customValue?.trim(),
      nested?.textDetail?.trim(),
    ].filter(Boolean).join(' '))
    .filter(Boolean);

  return [
    ...labels,
    answer.customValue.trim(),
    answer.textDetail.trim(),
    ...nestedText,
  ]
    .filter(Boolean)
    .join('；')
    .slice(0, 90);
}

function createStageSampleKey(): string {
  return JSON.stringify(stagePreviewItems.value.map(item => [item.id, item.text]));
}

async function openStageDrawer() {
  showStageDrawer.value = true;
  await refreshStageSample();
}

async function refreshStageSample() {
  const items = stagePreviewItems.value;
  const sampleKey = createStageSampleKey();

  if (items.length === 0 || sampleKey === lastStageSampleKey.value) {
    return;
  }

  isGeneratingStageSample.value = true;
  stageSampleError.value = '';

  try {
    const response = await api.generateStagePreview(items, interviewer.value.name);
    stageSampleText.value = response.data?.content || '';
    if (!stageSampleText.value) {
      stageSampleError.value = '已经把刚才聊出的内容收住了。等您再多说一点，我再替您写成更像样的一小段。';
    } else {
      lastStageSampleKey.value = sampleKey;
    }
  } catch (error) {
    stageSampleError.value = '刚才的内容已经保存好了，只是这一小段暂时没写出来。您可以继续聊，等网络顺一点我再替您生成。';
  } finally {
    isGeneratingStageSample.value = false;
  }
}

function findSelectedFollowUps(): QuestionType[] {
  if (!currentQuestion.value?.options?.length) {
    return [];
  }

  return currentQuestion.value.options
    .filter(option => currentAnswer.value.selectedOptions?.includes(option.value))
    .flatMap(option => option.followUpQuestions || []);
}

function normalizeAnswer(answer: any) {
  if (!answer || typeof answer !== 'object') {
    return {
      selectedOptions: [],
      customValue: '',
      textDetail: '',
      nestedAnswers: {},
    };
  }

  return {
    selectedOptions: Array.isArray(answer.selectedOptions) ? answer.selectedOptions : [],
    customValue: typeof answer.customValue === 'string' ? answer.customValue : '',
    textDetail: typeof answer.textDetail === 'string' ? answer.textDetail : '',
    nestedAnswers: answer.nestedAnswers && typeof answer.nestedAnswers === 'object'
      ? answer.nestedAnswers
      : {},
  };
}

function hasAnswerContent(question: QuestionType, rawAnswer: any): boolean {
  const answer = normalizeAnswer(rawAnswer);

  if (question.type === 'text') {
    return Boolean(answer.customValue.trim());
  }

  if (question.type === 'hybrid') {
    return Boolean(answer.selectedOptions.length || answer.textDetail.trim());
  }

  return answer.selectedOptions.length > 0;
}

async function goToNextQuestion() {
  errorMessage.value = '';
  questionHistory.value.push({
    themeIndex: currentThemeIndex.value,
    questionIndex: currentQuestionIndex.value,
  });

  moveToNextQuestion();
  persistProgress();
}

function goToPreviousQuestion() {
  const previous = questionHistory.value.pop();
  if (!previous) {
    return;
  }

  currentThemeIndex.value = previous.themeIndex;
  currentQuestionIndex.value = previous.questionIndex;
  persistProgress();
}

function moveToNextQuestion() {
  if (isLastQuestion.value) {
    submitQuestionnaire();
    return;
  }

  if (currentQuestionIndex.value < (currentTheme.value?.questions.length || 0) - 1) {
    currentQuestionIndex.value += 1;
    return;
  }

  currentThemeIndex.value += 1;
  currentQuestionIndex.value = 0;
}

async function submitQuestionnaire() {
  isLoading.value = true;

  try {
    const response = await api.saveAnswers(allAnswers.value);
    const answerId = response.data.id;
    clearPersistedProgress();
    allowRouteLeave.value = true;
    router.push(`/generating?answerId=${answerId}`);
  } catch (error: any) {
    errorMessage.value = error.message || '提交失败';
  } finally {
    isLoading.value = false;
  }
}

function handleBack() {
  if (answeredCount.value <= 0) {
    allowRouteLeave.value = true;
    router.push('/home');
    return;
  }

  pendingRoute.value = '/home';
  showLeaveModal.value = true;
}

function confirmLeave() {
  persistProgress();
  allowRouteLeave.value = true;
  const target = pendingRoute.value || '/home';
  pendingRoute.value = null;
  router.push(target);
}

function cancelLeave() {
  pendingRoute.value = null;
  showLeaveModal.value = false;
}

function persistProgress() {
  localStorage.setItem(ANSWER_STORAGE_KEY, JSON.stringify(allAnswers.value));
  localStorage.setItem(
    SESSION_STORAGE_KEY,
    JSON.stringify({
      themeIndex: currentThemeIndex.value,
      questionIndex: currentQuestionIndex.value,
      answeredCount: answeredCount.value,
      updatedAt: Date.now(),
      interviewerId: interviewerId.value,
      questionnaireVersion: questionnaireVersion.value,
    })
  );
}

function clearPersistedProgress() {
  localStorage.removeItem(ANSWER_STORAGE_KEY);
  localStorage.removeItem(SESSION_STORAGE_KEY);
}

function restoreProgress() {
  const savedSession = localStorage.getItem(SESSION_STORAGE_KEY);
  if (!savedSession) {
    const savedAnswers = localStorage.getItem(ANSWER_STORAGE_KEY);
    if (savedAnswers) {
      try {
        allAnswers.value = JSON.parse(savedAnswers);
      } catch (error) {
        console.error('Failed to restore answers:', error);
      }
    }
    return;
  }

  try {
    const session = JSON.parse(savedSession);
    if (
      session.questionnaireVersion
      && questionnaireVersion.value
      && session.questionnaireVersion !== questionnaireVersion.value
    ) {
      clearPersistedProgress();
      allAnswers.value = {};
      resumeNotice.value = '';
      currentThemeIndex.value = 0;
      currentQuestionIndex.value = 0;
      return;
    }

    const savedAnswers = localStorage.getItem(ANSWER_STORAGE_KEY);
    if (savedAnswers) {
      try {
        allAnswers.value = JSON.parse(savedAnswers);
      } catch (error) {
        console.error('Failed to restore answers:', error);
      }
    }

    if (!route.query.interviewerId && typeof session.interviewerId === 'string') {
      interviewerId.value = session.interviewerId;
      refreshInterviewerVoice();
    }
    if (typeof session.themeIndex === 'number') {
      currentThemeIndex.value = session.themeIndex;
    }
    if (typeof session.questionIndex === 'number') {
      currentQuestionIndex.value = session.questionIndex;
    }

    if ((session.answeredCount || 0) > 0) {
      const lastTheme = questionTemplates.value[session.themeIndex]?.theme || '上次那一段';
      resumeNotice.value = interviewer.value.resumeTemplate(lastTheme);
    }
  } catch (error) {
    console.error('Failed to restore questionnaire session:', error);
  }
}

function setupBeforeUnloadReminder() {
  beforeUnloadHandler = (event: BeforeUnloadEvent) => {
    if (allowRouteLeave.value || answeredCount.value <= 0) {
      return;
    }

    persistProgress();
    event.preventDefault();
    event.returnValue = '';
  };

  window.addEventListener('beforeunload', beforeUnloadHandler);
}

onMounted(async () => {
  try {
    isLoading.value = true;
    interviewerId.value = typeof route.query.interviewerId === 'string'
      ? route.query.interviewerId
      : defaultInterviewerId;

    const response = await api.getQuestionnaire();
    const dbQuestionnaire = response.data;

    questionnaireVersion.value = dbQuestionnaire.version || '';
    rawQuestions.value = dbQuestionnaire.questions || [];
    refreshInterviewerVoice();
    restoreProgress();
    setupBeforeUnloadReminder();

    autoSaveTimer = setInterval(() => {
      persistProgress();
    }, 5000);
  } catch (error: any) {
    errorMessage.value = error.message || '加载问卷失败';
  } finally {
    isLoading.value = false;
  }
});

onBeforeUnmount(() => {
  if (autoSaveTimer) {
    clearInterval(autoSaveTimer);
    autoSaveTimer = null;
  }

  if (beforeUnloadHandler) {
    window.removeEventListener('beforeunload', beforeUnloadHandler);
    beforeUnloadHandler = null;
  }
});

onBeforeRouteLeave((to) => {
  if (allowRouteLeave.value || answeredCount.value <= 0) {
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
  transition: background 0.2s;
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
  position: relative;
}

.progress-bar {
  height: 100%;
  background: linear-gradient(90deg, #d4663d 0%, #e8824d 100%);
  transition: width 0.3s ease;
}

.questionnaire-content {
  max-width: 800px;
  margin: 0 auto;
  padding: 40px 20px;
  position: relative;
}

.interviewer-banner {
  display: flex;
  gap: 16px;
  align-items: flex-start;
  background: #fff9f1;
  border: 1px solid #ead7bf;
  border-radius: 12px;
  padding: 18px;
  margin-bottom: 18px;
}

.interviewer-badge {
  flex-shrink: 0;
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

.interviewer-choice-card {
  background: #fffdf8;
  border: 1px solid #ead7bf;
  border-radius: 12px;
  padding: 16px 18px;
  margin-bottom: 18px;
  box-shadow: 0 3px 10px rgba(92, 60, 29, 0.05);
}

.interviewer-choice-copy {
  margin-bottom: 12px;
}

.interviewer-choice-kicker {
  margin: 0 0 4px 0;
  font-size: 15px;
  font-weight: 600;
  color: #7a4f31;
}

.interviewer-choice-note {
  margin: 0;
  font-size: 14px;
  line-height: 1.7;
  color: #756354;
}

.interviewer-choice-list {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}

.interviewer-choice-button {
  min-height: 72px;
  display: flex;
  align-items: center;
  gap: 12px;
  border: 1px solid #ead7bf;
  border-radius: 12px;
  background: #fff8ef;
  padding: 12px;
  cursor: pointer;
  text-align: left;
  transition: border-color 0.2s ease, box-shadow 0.2s ease, transform 0.2s ease;
}

.interviewer-choice-button:hover,
.interviewer-choice-button.active {
  border-color: #d4663d;
  box-shadow: 0 6px 18px rgba(143, 86, 45, 0.14);
  transform: translateY(-1px);
}

.interviewer-choice-button.active {
  background: #fff1e4;
}

.choice-icon {
  flex-shrink: 0;
  width: 42px;
  height: 42px;
  border-radius: 50%;
  background: #ead0ae;
  color: #744726;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  font-weight: 700;
}

.choice-main {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.choice-name {
  font-size: 16px;
  font-weight: 600;
  color: #5b4635;
}

.choice-style {
  font-size: 13px;
  line-height: 1.5;
  color: #7d6b5b;
}

.resume-notice {
  background: #fff8ef;
  border: 1px solid #ead7bf;
  border-radius: 12px;
  padding: 16px 18px;
  margin-bottom: 18px;
  box-shadow: 0 3px 10px rgba(92, 60, 29, 0.06);
}

.resume-title {
  margin: 0 0 6px 0;
  font-size: 15px;
  font-weight: 600;
  color: #8b5a2b;
}

.resume-text {
  margin: 0;
  font-size: 15px;
  line-height: 1.7;
  color: #6f6255;
}

.stage-preview-card {
  background: #fffdf8;
  border: 1px solid #ead7bf;
  border-radius: 12px;
  padding: 16px 18px;
  margin-bottom: 18px;
  box-shadow: 0 3px 10px rgba(92, 60, 29, 0.05);
}

.stage-preview-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.stage-preview-kicker {
  margin: 0 0 4px 0;
  font-size: 13px;
  color: #9a704f;
}

.stage-preview-title {
  margin: 0;
  font-size: 17px;
  color: #5b4635;
}

.stage-preview-note {
  margin: 6px 0 0 0;
  font-size: 14px;
  line-height: 1.6;
  color: #7d6b5b;
}

.stage-preview-toggle {
  min-height: 44px;
  padding: 0 16px;
  border: 1px solid #d8b98f;
  border-radius: 999px;
  background: #fff8ef;
  color: #7a4f31;
  font-size: 14px;
  cursor: pointer;
  white-space: nowrap;
}

.stage-preview-body {
  margin-top: 14px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.stage-preview-empty {
  margin: 0;
  font-size: 14px;
  line-height: 1.7;
  color: #7d6b5b;
}

.stage-preview-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 12px;
  border-radius: 10px;
  background: #fff8ef;
}

.stage-preview-item-title {
  font-size: 14px;
  font-weight: 600;
  color: #7a4f31;
}

.stage-preview-item-text {
  font-size: 14px;
  line-height: 1.6;
  color: #5f5146;
}

.theme-card {
  background: #ffffff;
  border-radius: 12px;
  padding: 32px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  animation: fadeIn 0.3s ease;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(20px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.theme-header {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 32px;
  padding-bottom: 24px;
  border-bottom: 2px solid #e8e0d5;
}

.theme-icon {
  font-size: 48px;
  line-height: 1;
}

.theme-info {
  flex: 1;
}

.theme-title {
  font-family: 'Noto Serif SC', serif;
  font-size: 24px;
  font-weight: 600;
  color: #3d3d3d;
  margin: 0 0 8px 0;
}

.theme-description {
  font-size: 15px;
  color: #888888;
  margin: 0;
  line-height: 1.6;
}

.theme-questions {
  margin-bottom: 32px;
}

.acknowledgement-panel {
  margin-bottom: 18px;
  padding: 14px 16px;
  background: #fffaf4;
  border: 1px solid #efe0ca;
  border-radius: 10px;
}

.acknowledgement-text {
  margin: 0 0 6px 0;
  font-size: 15px;
  line-height: 1.7;
  color: #644b39;
}

.acknowledgement-next {
  margin: 0;
  font-size: 14px;
  line-height: 1.7;
  color: #8a7664;
}

.encouragement-panel {
  margin-bottom: 24px;
  padding: 16px 18px;
  background: #fcf5ea;
  border-radius: 10px;
  border-left: 4px solid #d4663d;
}

.encouragement-text {
  margin: 0 0 8px 0;
  font-size: 16px;
  line-height: 1.7;
  color: #5b4635;
}

.encouragement-subtext {
  margin: 0;
  font-size: 14px;
  line-height: 1.7;
  color: #8a7868;
}

.theme-actions {
  display: flex;
  gap: 16px;
  justify-content: flex-end;
}

.action-btn {
  min-height: 48px;
  padding: 0 32px;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.primary-btn {
  background: #d4663d;
  color: #ffffff;
}

.primary-btn:hover:not(:disabled) {
  background: #c55a35;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(212, 102, 61, 0.3);
}

.primary-btn:disabled {
  background: #cccccc;
  cursor: not-allowed;
  transform: none;
}

.secondary-btn {
  background: #f5f5f5;
  color: #3d3d3d;
}

.secondary-btn:hover {
  background: #e8e8e8;
}

.loading-overlay {
  position: fixed;
  inset: 0;
  background: rgba(255, 255, 255, 0.9);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.loading-spinner {
  width: 48px;
  height: 48px;
  border: 4px solid #e8e0d5;
  border-top-color: #d4663d;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.loading-overlay p {
  margin-top: 16px;
  font-size: 16px;
  color: #3d3d3d;
}

.error-message {
  margin-top: 16px;
  color: #c2472d;
  font-size: 15px;
  text-align: center;
}

.stage-floating-button {
  position: fixed;
  right: 24px;
  bottom: 24px;
  z-index: 900;
  min-height: 56px;
  min-width: 178px;
  border: 1px solid #d8b98f;
  border-radius: 999px;
  background: #fff8ef;
  color: #6b4328;
  box-shadow: 0 10px 28px rgba(99, 63, 33, 0.18);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 0 18px;
}

.floating-button-title {
  font-size: 15px;
  font-weight: 600;
}

.floating-button-count {
  min-width: 38px;
  padding: 3px 8px;
  border-radius: 999px;
  background: #d4663d;
  color: #ffffff;
  font-size: 13px;
  line-height: 1.4;
}

.stage-drawer-overlay {
  position: fixed;
  inset: 0;
  z-index: 1800;
  background: rgba(58, 42, 28, 0.28);
  display: flex;
  justify-content: flex-end;
  align-items: stretch;
  padding: 18px;
}

.stage-drawer {
  width: min(420px, 100%);
  background: #fffdf8;
  border: 1px solid #ead7bf;
  border-radius: 18px;
  box-shadow: 0 20px 50px rgba(52, 35, 20, 0.22);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.stage-drawer-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  padding: 20px;
  border-bottom: 1px solid #ead7bf;
  background: #fff8ef;
}

.stage-drawer-kicker {
  margin: 0 0 5px 0;
  font-size: 13px;
  color: #9a704f;
}

.stage-drawer-title {
  margin: 0;
  font-size: 20px;
  color: #5b4635;
}

.stage-drawer-close {
  min-height: 44px;
  flex-shrink: 0;
  padding: 0 14px;
  border: 1px solid #d8b98f;
  border-radius: 999px;
  background: #ffffff;
  color: #7a4f31;
  font-size: 14px;
  cursor: pointer;
}

.stage-drawer-body {
  flex: 1;
  overflow-y: auto;
  padding: 18px 20px 22px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.stage-sample-card {
  padding: 18px;
  border-radius: 14px;
  background: linear-gradient(145deg, #fff7eb 0%, #fffdf8 100%);
  border: 1px solid #ead7bf;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.75);
}

.stage-sample-label {
  margin: 0 0 10px 0;
  font-size: 13px;
  color: #9a704f;
}

.stage-sample-text,
.stage-sample-loading,
.stage-sample-error {
  margin: 0;
  font-size: 17px;
  line-height: 1.9;
  color: #4f3d30;
}

.stage-sample-loading,
.stage-sample-error {
  font-size: 15px;
  color: #7d6b5b;
}

.stage-source-title {
  margin: 6px 0 0 0;
  font-size: 13px;
  color: #9a704f;
}

@media (max-width: 768px) {
  .questionnaire-content {
    padding: 24px 16px 96px;
  }

  .interviewer-banner {
    padding: 16px;
  }

  .interviewer-choice-list {
    grid-template-columns: 1fr;
  }

  .interviewer-choice-button {
    min-height: 76px;
  }

  .theme-card {
    padding: 24px 18px;
  }

  .theme-header {
    align-items: flex-start;
  }

  .theme-title {
    font-size: 22px;
  }

  .theme-actions {
    flex-direction: column;
  }

  .action-btn {
    width: 100%;
  }

  .stage-floating-button {
    left: 16px;
    right: 16px;
    bottom: 16px;
    width: auto;
  }

  .stage-drawer-overlay {
    align-items: flex-end;
    padding: 12px;
  }

  .stage-drawer {
    max-height: 82vh;
    border-radius: 18px 18px 14px 14px;
  }

  .stage-drawer-header {
    padding: 18px;
  }
}
</style>
