import { computed, ref } from 'vue';
import { defineStore } from 'pinia';
import * as api from '@/services/api';
import { getDraftAnswers, setDraftAnswers, clearDraftAnswers } from '@/utils/storage';
import {
  applyInterviewerVoice,
  defaultInterviewerId,
  getInterviewerProfile,
} from '@/config/interviewers';
import type { NestedQuestion, ThemeQuestion } from '@/data/question-templates';

type AnswerValue = {
  selectedOptions: string[];
  customValue: string;
  textDetail: string;
  nestedAnswers: Record<string, AnswerValue>;
};

type InterviewMessage = {
  id: string;
  role: 'interviewer' | 'user' | 'system';
  kind: 'question' | 'answer' | 'acknowledgement' | 'resume' | 'suggestion';
  nodeId: string;
  themeId: string;
  text: string;
};

type SessionMeta = {
  questionnaireVersion: string;
  interviewerId: string;
  currentThemeIndex: number;
  currentNodeId: string | null;
  pathStack: string[];
  questionHistory: Array<{ themeIndex: number; nodeId: string }>;
  answerId: number | null;
  updatedAt: number;
};

const DRAFT_SESSION_KEY = 'questionnaire_session_meta';

function createEmptyAnswer(): AnswerValue {
  return {
    selectedOptions: [],
    customValue: '',
    textDetail: '',
    nestedAnswers: {},
  };
}

function normalizeAnswer(answer: any): AnswerValue {
  if (!answer || typeof answer !== 'object') {
    return createEmptyAnswer();
  }

  const nestedAnswers: Record<string, AnswerValue> = {};
  const rawNested = answer.nestedAnswers && typeof answer.nestedAnswers === 'object'
    ? answer.nestedAnswers
    : {};

  for (const [key, value] of Object.entries(rawNested)) {
    nestedAnswers[key] = normalizeAnswer(value);
  }

  return {
    selectedOptions: Array.isArray(answer.selectedOptions) ? answer.selectedOptions : [],
    customValue: typeof answer.customValue === 'string' ? answer.customValue : '',
    textDetail: typeof answer.textDetail === 'string' ? answer.textDetail : '',
    nestedAnswers,
  };
}

function cloneAnswer(answer: AnswerValue): AnswerValue {
  return normalizeAnswer(JSON.parse(JSON.stringify(answer)));
}

function ensureStorageAvailable() {
  return typeof window !== 'undefined' && typeof localStorage !== 'undefined';
}

export const useQuestionnaireStore = defineStore('questionnaire', () => {
  const questionnaireVersion = ref('');
  const rawQuestions = ref<any[]>([]);
  const themes = ref<ThemeQuestion[]>([]);
  const interviewerId = ref(defaultInterviewerId);
  const answerTree = ref<Record<string, AnswerValue>>({});
  const currentThemeIndex = ref(0);
  const currentNodeId = ref<string | null>(null);
  const pathStack = ref<string[]>([]);
  const questionHistory = ref<Array<{ themeIndex: number; nodeId: string }>>([]);
  const isLoading = ref(false);
  const error = ref<string | null>(null);
  const status = ref<'draft' | 'submitted'>('draft');
  const storyFragments = ref<Record<string, any>>({});
  const currentAnswerId = ref<number | null>(null);
  const messages = ref<InterviewMessage[]>([]);
  const resumeNotice = ref('');
  const stageSampleText = ref('');
  const stageSampleError = ref('');
  const isGeneratingStageSample = ref(false);
  const lastStageSampleKey = ref('');
  let autoSaveTimer: ReturnType<typeof setInterval> | null = null;

  const interviewer = computed(() => getInterviewerProfile(interviewerId.value));
  const totalCount = computed(() => themes.value.length);

  const currentTheme = computed(() => themes.value[currentThemeIndex.value] || null);

  const currentQuestion = computed<NestedQuestion | null>(() => {
    if (!currentTheme.value || !currentNodeId.value) {
      return null;
    }

    return findQuestionById(currentTheme.value.questions[0], currentNodeId.value);
  });

  const currentAnswer = computed<AnswerValue>(() => {
    if (!currentNodeId.value) {
      return createEmptyAnswer();
    }

    return ensureAnswer(currentNodeId.value);
  });

  const answeredCount = computed(() => {
    return themes.value.filter(theme => hasAnswerContent(answerTree.value[theme.id])).length;
  });

  const progress = computed(() => {
    return totalCount.value === 0 ? 0 : Math.round((answeredCount.value / totalCount.value) * 100);
  });

  const canGoPrevious = computed(() => questionHistory.value.length > 0);
  const isLastTheme = computed(() => currentThemeIndex.value >= themes.value.length - 1);

  const stagePreviewItems = computed(() => {
    return themes.value
      .map(theme => {
        const text = summarizeAnswerForPreview(theme.questions[0], answerTree.value[theme.id]);
        if (!text) {
          return null;
        }

        return {
          id: theme.id,
          title: theme.theme,
          text,
        };
      })
      .filter(Boolean) as Array<{ id: string; title: string; text: string }>;
  });

  function setError(message: string | null) {
    error.value = message;
  }

  function ensureAnswer(nodeId: string): AnswerValue {
    if (!answerTree.value[nodeId]) {
      answerTree.value[nodeId] = createEmptyAnswer();
    }

    return answerTree.value[nodeId];
  }

  function setInterviewer(id: string) {
    interviewerId.value = id || defaultInterviewerId;
    rewrapThemes();
    rebuildMessages();
    persistDraft();
  }

  function convertDbQuestionToComponent(dbQuestion: any): NestedQuestion {
    const question: NestedQuestion = {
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
      inputKind: dbQuestion.inputKind || 'long',
      options: (dbQuestion.options || []).map((opt: any) => ({
        id: opt.id || opt.value,
        label: opt.label,
        value: opt.value,
        followUpQuestions: opt.followUpQuestions?.map((child: any) => convertDbQuestionToComponent(child)),
      })),
      required: dbQuestion.required === true,
      canSkip: dbQuestion.canSkip === true,
      maxLength: dbQuestion.maxLength || 2000,
      minLength: dbQuestion.minLength,
      placeholder: dbQuestion.placeholder || interviewer.value.textPlaceholder,
      followUpQuestions: dbQuestion.followUpQuestions?.map((child: any) => convertDbQuestionToComponent(child)) || [],
    };

    return question;
  }

  function createThemeDescription(dbQuestion: any, index: number): string {
    return dbQuestion.description || dbQuestion.hint || `第 ${index + 1} 段采访，我们从这里继续。`;
  }

  function rewrapThemes() {
    const baseThemes = rawQuestions.value.map((dbQuestion, index) => ({
      id: dbQuestion.id || `theme_${index + 1}`,
      theme: dbQuestion.title || `问题 ${index + 1}`,
      description: createThemeDescription(dbQuestion, index),
      icon: dbQuestion.icon || '记',
      questions: [convertDbQuestionToComponent(dbQuestion)],
    }));

    themes.value = applyInterviewerVoice(baseThemes, interviewerId.value);
  }

  function findQuestionById(question: NestedQuestion, targetId: string): NestedQuestion | null {
    if (question.id === targetId) {
      return question;
    }

    for (const followUp of question.followUpQuestions || []) {
      const found = findQuestionById(followUp, targetId);
      if (found) {
        return found;
      }
    }

    for (const option of question.options || []) {
      for (const followUp of option.followUpQuestions || []) {
        const found = findQuestionById(followUp, targetId);
        if (found) {
          return found;
        }
      }
    }

    return null;
  }

  function hasAnswerContent(answer?: AnswerValue): boolean {
    if (!answer) {
      return false;
    }

    if (answer.selectedOptions.length > 0) {
      return true;
    }

    if (answer.customValue.trim() || answer.textDetail.trim()) {
      return true;
    }

    return Object.values(answer.nestedAnswers).some(child => hasAnswerContent(child));
  }

  function summarizeAnswerForPreview(question: NestedQuestion, answer?: AnswerValue): string {
    const normalized = normalizeAnswer(answer);
    const labels = (question.options || [])
      .filter(option => normalized.selectedOptions.includes(option.value))
      .map(option => option.label);

    const nestedTexts = Object.entries(normalized.nestedAnswers)
      .map(([nestedId, nestedAnswer]) => {
        const nestedQuestion = findQuestionById(question, nestedId);
        if (!nestedQuestion) {
          return '';
        }
        return summarizeAnswerForPreview(nestedQuestion, nestedAnswer);
      })
      .filter(Boolean);

    return [
      ...labels,
      normalized.customValue.trim(),
      normalized.textDetail.trim(),
      ...nestedTexts,
    ]
      .filter(Boolean)
      .join('；')
      .slice(0, 100);
  }

  function summarizeCurrentAnswer(): string {
    const question = currentQuestion.value;
    const answer = currentAnswer.value;

    if (!question) {
      return '';
    }

    const labels = (question.options || [])
      .filter(option => answer.selectedOptions.includes(option.value))
      .map(option => option.label);

    const firstSnippet = [
      ...labels,
      answer.customValue.trim(),
      answer.textDetail.trim(),
    ]
      .find(Boolean);

    return firstSnippet ? String(firstSnippet).slice(0, 32) : '';
  }

  function getCurrentPathQuestionIds(): string[] {
    return [...pathStack.value];
  }

  function getNextNodeId(question: NestedQuestion, answer: AnswerValue): string | null {
    for (const option of question.options || []) {
      if (answer.selectedOptions.includes(option.value) && option.followUpQuestions?.length) {
        const unansweredChild = option.followUpQuestions.find(child => !hasAnswerContent(answerTree.value[child.id]));
        if (unansweredChild) {
          return unansweredChild.id;
        }
      }
    }

    if (question.followUpQuestions?.length) {
      const unansweredChild = question.followUpQuestions.find(child => !hasAnswerContent(answerTree.value[child.id]));
      if (unansweredChild) {
        return unansweredChild.id;
      }
    }

    return null;
  }

  function getThemeRoot(themeIndex: number): NestedQuestion | null {
    return themes.value[themeIndex]?.questions[0] || null;
  }

  function getNextThemeRootId(themeIndex: number): string | null {
    return getThemeRoot(themeIndex)?.id || null;
  }

  function appendMessage(message: InterviewMessage) {
    messages.value.push(message);
  }

  function questionMessageFor(nodeId: string, themeId: string, text: string): InterviewMessage {
    return {
      id: `question-${nodeId}-${messages.value.length}`,
      role: 'interviewer',
      kind: 'question',
      nodeId,
      themeId,
      text,
    };
  }

  function userMessageFor(nodeId: string, themeId: string, text: string): InterviewMessage {
    return {
      id: `answer-${nodeId}-${messages.value.length}`,
      role: 'user',
      kind: 'answer',
      nodeId,
      themeId,
      text,
    };
  }

  function acknowledgementMessageFor(nodeId: string, themeId: string, text: string): InterviewMessage {
    return {
      id: `ack-${nodeId}-${messages.value.length}`,
      role: 'interviewer',
      kind: 'acknowledgement',
      nodeId,
      themeId,
      text,
    };
  }

  function suggestionMessageFor(nodeId: string, themeId: string, text: string): InterviewMessage {
    return {
      id: `suggest-${nodeId}-${messages.value.length}`,
      role: 'system',
      kind: 'suggestion',
      nodeId,
      themeId,
      text,
    };
  }

  function buildAnswerSummary(question: NestedQuestion, answer: AnswerValue): string {
    const labels = (question.options || [])
      .filter(option => answer.selectedOptions.includes(option.value))
      .map(option => option.label);

    const parts = [
      ...labels,
      answer.customValue.trim(),
      answer.textDetail.trim(),
    ].filter(Boolean);

    if (parts.length === 0) {
      return '先记到这里。';
    }

    return parts.join('；');
  }

  function rebuildMessages() {
    messages.value = [];

    if (resumeNotice.value) {
      messages.value.push({
        id: 'resume-notice',
        role: 'system',
        kind: 'resume',
        nodeId: currentNodeId.value || 'resume',
        themeId: currentTheme.value?.id || 'resume',
        text: resumeNotice.value,
      });
    }

    for (let themeIndex = 0; themeIndex <= currentThemeIndex.value; themeIndex += 1) {
      const themeRoot = getThemeRoot(themeIndex);
      if (!themeRoot) {
        continue;
      }

      const collectedIds = collectVisitedNodes(themeRoot);
      for (const nodeId of collectedIds) {
        const question = findQuestionById(themeRoot, nodeId);
        const answer = answerTree.value[nodeId];
        if (!question) {
          continue;
        }

        messages.value.push(questionMessageFor(nodeId, themeRoot.id, question.content));

        if (hasAnswerContent(answer)) {
          messages.value.push(userMessageFor(nodeId, themeRoot.id, buildAnswerSummary(question, answer)));
        }
      }
    }
  }

  function collectVisitedNodes(question: NestedQuestion): string[] {
    const visited: string[] = [];

    function visit(node: NestedQuestion) {
      if (!hasAnswerContent(answerTree.value[node.id]) && node.id !== currentNodeId.value) {
        return;
      }

      visited.push(node.id);
      const answer = answerTree.value[node.id];

      for (const option of node.options || []) {
        if (answer?.selectedOptions.includes(option.value)) {
          for (const child of option.followUpQuestions || []) {
            visit(child);
          }
        }
      }

      for (const child of node.followUpQuestions || []) {
        visit(child);
      }
    }

    visit(question);
    return visited;
  }

  function persistDraft() {
    setDraftAnswers(answerTree.value);

    if (!ensureStorageAvailable()) {
      return;
    }

    const payload: SessionMeta = {
      questionnaireVersion: questionnaireVersion.value,
      interviewerId: interviewerId.value,
      currentThemeIndex: currentThemeIndex.value,
      currentNodeId: currentNodeId.value,
      pathStack: [...pathStack.value],
      questionHistory: [...questionHistory.value],
      answerId: currentAnswerId.value,
      updatedAt: Date.now(),
    };

    localStorage.setItem(DRAFT_SESSION_KEY, JSON.stringify(payload));
  }

  function clearPersistedDraft() {
    clearDraftAnswers();
    if (ensureStorageAvailable()) {
      localStorage.removeItem(DRAFT_SESSION_KEY);
    }
  }

  function restoreDraft() {
    const storedAnswers = getDraftAnswers();
    if (storedAnswers && typeof storedAnswers === 'object') {
      const normalized: Record<string, AnswerValue> = {};
      for (const [key, value] of Object.entries(storedAnswers)) {
        normalized[key] = normalizeAnswer(value);
      }
      answerTree.value = normalized;
    }

    if (!ensureStorageAvailable()) {
      return;
    }

    const sessionRaw = localStorage.getItem(DRAFT_SESSION_KEY);
    if (!sessionRaw) {
      return;
    }

    try {
      const session = JSON.parse(sessionRaw) as SessionMeta;
      if (
        session.questionnaireVersion
        && questionnaireVersion.value
        && session.questionnaireVersion !== questionnaireVersion.value
      ) {
        clearPersistedDraft();
        return;
      }

      interviewerId.value = session.interviewerId || interviewerId.value;
      rewrapThemes();
      currentThemeIndex.value = typeof session.currentThemeIndex === 'number' ? session.currentThemeIndex : 0;
      currentNodeId.value = session.currentNodeId || getNextThemeRootId(currentThemeIndex.value);
      pathStack.value = Array.isArray(session.pathStack) ? session.pathStack : [];
      questionHistory.value = Array.isArray(session.questionHistory) ? session.questionHistory : [];
      currentAnswerId.value = session.answerId || null;

      if (answeredCount.value > 0) {
        const themeName = themes.value[currentThemeIndex.value]?.theme || '上次那一段';
        resumeNotice.value = interviewer.value.resumeTemplate(themeName);
      }
    } catch (_error) {
      clearPersistedDraft();
    }
  }

  function startAutoSave() {
    if (autoSaveTimer) {
      clearInterval(autoSaveTimer);
    }

    autoSaveTimer = setInterval(() => {
      persistDraft();
    }, 5000);
  }

  function stopAutoSave() {
    if (autoSaveTimer) {
      clearInterval(autoSaveTimer);
      autoSaveTimer = null;
    }
  }

  async function fetchQuestionnaire() {
    isLoading.value = true;
    error.value = null;

    try {
      const response = await api.getQuestionnaire();
      questionnaireVersion.value = String(response.data?.version || '');
      rawQuestions.value = response.data?.questions || [];
      rewrapThemes();

      if (!currentNodeId.value) {
        currentNodeId.value = getNextThemeRootId(0);
      }
    } catch (err: any) {
      error.value = err.message || '加载问卷失败';
      throw err;
    } finally {
      isLoading.value = false;
    }
  }

  async function initialize(interviewerOverride?: string) {
    if (interviewerOverride) {
      interviewerId.value = interviewerOverride;
    }

    await fetchQuestionnaire();
    restoreDraft();

    if (!currentNodeId.value) {
      currentNodeId.value = getNextThemeRootId(currentThemeIndex.value);
    }

    if (messages.value.length === 0 && currentQuestion.value && currentTheme.value) {
      appendMessage(questionMessageFor(currentQuestion.value.id, currentTheme.value.id, currentQuestion.value.content));
    } else {
      rebuildMessages();
    }

    startAutoSave();
  }

  async function generateInterviewResponse(answerText: string) {
    if (!currentQuestion.value || !currentTheme.value) {
      return null;
    }

    try {
      const response = await api.generateInterviewResponse({
        interviewer_name: interviewer.value.name,
        interviewer_style: interviewer.value.style,
        theme_title: currentTheme.value.theme,
        question: currentQuestion.value.content,
        answer: answerText,
        has_follow_up: Boolean(getNextNodeId(currentQuestion.value, currentAnswer.value)),
      });

      return response.data || null;
    } catch (_error) {
      return null;
    }
  }

  function updateCurrentAnswer(answer: AnswerValue) {
    if (!currentNodeId.value) {
      return;
    }

    answerTree.value[currentNodeId.value] = cloneAnswer(answer);
    persistDraft();
  }

  async function submitCurrentAnswer() {
    const question = currentQuestion.value;
    const theme = currentTheme.value;
    const answer = currentAnswer.value;

    if (!question || !theme || !currentNodeId.value) {
      return { completed: false };
    }

    const answerSummary = buildAnswerSummary(question, answer);
    appendMessage(userMessageFor(question.id, theme.id, answerSummary));

    const aiResponse = await generateInterviewResponse(answerSummary);
    const acknowledgement = aiResponse?.acknowledgement || interviewer.value.acknowledgeTemplate(summarizeCurrentAnswer() || '这一段');
    appendMessage(acknowledgementMessageFor(question.id, theme.id, acknowledgement));

    if (aiResponse?.suggestedFollowUp) {
      appendMessage(suggestionMessageFor(question.id, theme.id, aiResponse.suggestedFollowUp));
    }

    questionHistory.value.push({
      themeIndex: currentThemeIndex.value,
      nodeId: currentNodeId.value,
    });

    const nextNodeId = getNextNodeId(question, answer);
    if (nextNodeId) {
      pathStack.value = getCurrentPathQuestionIds();
      currentNodeId.value = nextNodeId;
      const nextQuestion = findQuestionById(theme.questions[0], nextNodeId);
      if (nextQuestion) {
        appendMessage(questionMessageFor(nextNodeId, theme.id, nextQuestion.content));
      }
      persistDraft();
      return { completed: false };
    }

    if (!isLastTheme.value) {
      currentThemeIndex.value += 1;
      pathStack.value = [];
      currentNodeId.value = getNextThemeRootId(currentThemeIndex.value);
      if (currentNodeId.value) {
        const nextTheme = currentTheme.value;
        const nextQuestion = currentQuestion.value;
        if (nextTheme && nextQuestion) {
          appendMessage(questionMessageFor(nextQuestion.id, nextTheme.id, nextQuestion.content));
        }
      }
      persistDraft();
      return { completed: false };
    }

    const saved = await api.saveAnswers(flattenAnswers());
    const savedAnswerId = saved.data?.id;
    currentAnswerId.value = savedAnswerId || null;

    if (!savedAnswerId) {
      throw new Error('保存回答失败');
    }

    const submitted = await api.submitAnswers(savedAnswerId);
    status.value = 'submitted';
    persistDraft();

    return {
      completed: true,
      answerId: submitted.data?.id || savedAnswerId,
    };
  }

  function flattenAnswers(): Record<string, any> {
    const flat: Record<string, any> = {};

    for (const [id, value] of Object.entries(answerTree.value)) {
      flat[id] = {
        selectedOptions: value.selectedOptions,
        customValue: value.customValue,
        textDetail: value.textDetail,
        nestedAnswers: value.nestedAnswers,
      };
    }

    return flat;
  }

  async function refreshStageSample(force = false) {
    const items = stagePreviewItems.value;
    const sampleKey = JSON.stringify(items.map(item => [item.id, item.text]));

    if (!force && (!items.length || sampleKey === lastStageSampleKey.value)) {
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
    } catch (_error) {
      stageSampleError.value = '刚才的内容已经保存好了，只是这一小段暂时没写出来。您可以继续聊，等网络顺一点我再替您生成。';
    } finally {
      isGeneratingStageSample.value = false;
    }
  }

  async function generateStoryFragmentAsync(answerId: number, themeId: string) {
    try {
      const fragment = await api.generateStoryFragment(answerId, themeId);
      if (fragment.success && fragment.data) {
        storyFragments.value[themeId] = fragment.data;
      }
    } catch (_err) {
      // 静默失败，不中断主流程
    }
  }

  function goToPreviousQuestion() {
    const previous = questionHistory.value.pop();
    if (!previous) {
      return;
    }

    currentThemeIndex.value = previous.themeIndex;
    currentNodeId.value = previous.nodeId;
    rebuildMessages();
    persistDraft();
  }

  function reset() {
    questionnaireVersion.value = '';
    rawQuestions.value = [];
    themes.value = [];
    answerTree.value = {};
    currentThemeIndex.value = 0;
    currentNodeId.value = null;
    pathStack.value = [];
    questionHistory.value = [];
    status.value = 'draft';
    storyFragments.value = {};
    currentAnswerId.value = null;
    messages.value = [];
    resumeNotice.value = '';
    stageSampleText.value = '';
    stageSampleError.value = '';
    lastStageSampleKey.value = '';
    stopAutoSave();
    clearPersistedDraft();
  }

  return {
    questionnaireVersion,
    themes,
    interviewerId,
    interviewer,
    answerTree,
    currentThemeIndex,
    currentNodeId,
    currentTheme,
    currentQuestion,
    currentAnswer,
    messages,
    resumeNotice,
    isLoading,
    error,
    status,
    storyFragments,
    currentAnswerId,
    stagePreviewItems,
    stageSampleText,
    stageSampleError,
    isGeneratingStageSample,
    answeredCount,
    totalCount,
    progress,
    canGoPrevious,
    isLastTheme,
    setError,
    initialize,
    setInterviewer,
    updateCurrentAnswer,
    submitCurrentAnswer,
    refreshStageSample,
    generateStoryFragmentAsync,
    goToPreviousQuestion,
    persistDraft,
    stopAutoSave,
    reset,
  };
});
