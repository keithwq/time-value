import { computed, ref } from 'vue';
import { defineStore } from 'pinia';
import * as api from '@/services/api';
import {
  applyInterviewerVoice,
  defaultInterviewerId,
  getInterviewerProfile,
} from '@/config/interviewers';
import type { NestedQuestion as QuestionType, ThemeQuestion } from '@/data/question-templates';

const ANSWER_STORAGE_KEY = 'questionnaire_answers';
const SESSION_STORAGE_KEY = 'questionnaire_session_meta';

type AnswerValue = {
  selectedOptions: string[];
  customValue: string;
  textDetail: string;
  nestedAnswers: Record<string, AnswerValue>;
};

type SessionMeta = {
  themeIndex: number;
  questionIndex: number;
  answeredCount: number;
  updatedAt: number;
  interviewerId: string;
  questionnaireVersion: string;
};

function normalizeAnswer(answer: unknown): AnswerValue {
  if (!answer || typeof answer !== 'object') {
    return {
      selectedOptions: [],
      customValue: '',
      textDetail: '',
      nestedAnswers: {},
    };
  }

  const value = answer as Partial<AnswerValue>;
  return {
    selectedOptions: Array.isArray(value.selectedOptions) ? value.selectedOptions : [],
    customValue: typeof value.customValue === 'string' ? value.customValue : '',
    textDetail: typeof value.textDetail === 'string' ? value.textDetail : '',
    nestedAnswers: value.nestedAnswers && typeof value.nestedAnswers === 'object'
      ? value.nestedAnswers
      : {},
  };
}

export const useQuestionnaireStore = defineStore('questionnaire', () => {
  const interviewerId = ref(defaultInterviewerId);
  const questionnaireVersion = ref('');
  const rawQuestions = ref<any[]>([]);
  const questionTemplates = ref<ThemeQuestion[]>([]);
  const currentThemeIndex = ref(0);
  const currentQuestionIndex = ref(0);
  const allAnswers = ref<Record<string, AnswerValue>>({});
  const isLoading = ref(false);
  const error = ref<string | null>(null);
  const resumeNotice = ref('');
  const isGeneratingStageSample = ref(false);
  const stageSampleText = ref('');
  const stageSampleError = ref('');
  const lastStageSampleKey = ref('');
  const questionHistory = ref<Array<{ themeIndex: number; questionIndex: number }>>([]);
  const storyFragments = ref<Record<string, any>>({});
  const currentAnswerId = ref<number | null>(null);
  let autoSaveTimer: ReturnType<typeof setInterval> | null = null;

  const interviewer = computed(() => getInterviewerProfile(interviewerId.value));

  const totalThemes = computed(() => questionTemplates.value.length);

  const currentTheme = computed(() => {
    return questionTemplates.value[currentThemeIndex.value] || null;
  });

  const currentQuestion = computed<QuestionType | null>(() => {
    return currentTheme.value?.questions[currentQuestionIndex.value] || null;
  });

  const currentAnswer = computed<AnswerValue>(() => {
    if (!currentQuestion.value) {
      return normalizeAnswer(null);
    }

    const questionId = currentQuestion.value.id;
    if (!allAnswers.value[questionId]) {
      allAnswers.value[questionId] = normalizeAnswer(null);
    }

    return allAnswers.value[questionId];
  });

  const answeredCount = computed(() => {
    return Object.values(allAnswers.value).filter(answer =>
      Boolean(
        answer?.customValue?.trim()
        || answer?.textDetail?.trim()
        || answer?.selectedOptions?.length
      )
    ).length;
  });

  const totalCount = computed(() => totalThemes.value);

  const progress = computed(() => {
    return totalThemes.value > 0 ? Math.round((answeredCount.value / totalThemes.value) * 100) : 0;
  });

  const progressPercent = computed(() => {
    return totalThemes.value > 0 ? (answeredCount.value / totalThemes.value) * 100 : 0;
  });

  const canGoPrevious = computed(() => questionHistory.value.length > 0);

  const isLastTheme = computed(() => {
    return currentThemeIndex.value === totalThemes.value - 1
      && currentQuestionIndex.value === ((currentTheme.value?.questions.length || 1) - 1);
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

  function summarizeAnswerForPreview(question: QuestionType, rawAnswer: unknown): string {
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
      .join('，')
      .slice(0, 90);
  }

  function createStageSampleKey(): string {
    return JSON.stringify(stagePreviewItems.value.map(item => [item.id, item.text]));
  }

  function persistDraft() {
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
      } satisfies SessionMeta)
    );
  }

  function clearPersistedProgress() {
    localStorage.removeItem(ANSWER_STORAGE_KEY);
    localStorage.removeItem(SESSION_STORAGE_KEY);
  }

  function stopAutoSave() {
    if (autoSaveTimer) {
      clearInterval(autoSaveTimer);
      autoSaveTimer = null;
    }
  }

  function startAutoSave() {
    stopAutoSave();
    autoSaveTimer = setInterval(() => {
      persistDraft();
    }, 5000);
  }

  function restoreProgress() {
    const savedSession = localStorage.getItem(SESSION_STORAGE_KEY);
    const savedAnswers = localStorage.getItem(ANSWER_STORAGE_KEY);

    if (!savedSession) {
      if (savedAnswers) {
        try {
          allAnswers.value = JSON.parse(savedAnswers);
        } catch (restoreError) {
          console.error('Failed to restore answers:', restoreError);
        }
      }
      return;
    }

    try {
      const session = JSON.parse(savedSession) as Partial<SessionMeta>;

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

      if (savedAnswers) {
        try {
          allAnswers.value = JSON.parse(savedAnswers);
        } catch (restoreError) {
          console.error('Failed to restore answers:', restoreError);
        }
      }

      if (typeof session.interviewerId === 'string') {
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
        const lastTheme = questionTemplates.value[session.themeIndex || 0]?.theme || '上次那一段';
        resumeNotice.value = interviewer.value.resumeTemplate(lastTheme);
      }
    } catch (restoreError) {
      console.error('Failed to restore questionnaire session:', restoreError);
    }
  }

  async function initialize(queryInterviewerId?: string) {
    isLoading.value = true;
    error.value = null;

    try {
      interviewerId.value = queryInterviewerId || defaultInterviewerId;
      const response = await api.getQuestionnaire();
      const dbQuestionnaire = response.data;

      questionnaireVersion.value = String(dbQuestionnaire.version || '');
      rawQuestions.value = dbQuestionnaire.questions || [];
      refreshInterviewerVoice();
      restoreProgress();
      startAutoSave();
    } catch (err: any) {
      error.value = err.message || '加载问卷失败';
      throw err;
    } finally {
      isLoading.value = false;
    }
  }

  function setInterviewer(id: string) {
    if (id === interviewerId.value) {
      return;
    }

    interviewerId.value = id;
    refreshInterviewerVoice();
    persistDraft();
  }

  function updateCurrentAnswer(value: unknown) {
    if (!currentQuestion.value) {
      return;
    }

    allAnswers.value[currentQuestion.value.id] = normalizeAnswer(value);
    persistDraft();
  }

  function goToPreviousQuestion() {
    const previous = questionHistory.value.pop();
    if (!previous) {
      return;
    }

    currentThemeIndex.value = previous.themeIndex;
    currentQuestionIndex.value = previous.questionIndex;
    persistDraft();
  }

  function moveToNextQuestion() {
    if (currentQuestionIndex.value < ((currentTheme.value?.questions.length || 1) - 1)) {
      currentQuestionIndex.value += 1;
      return;
    }

    currentThemeIndex.value += 1;
    currentQuestionIndex.value = 0;
  }

  async function generateStoryFragmentAsync(answerId: number, themeId: string) {
    try {
      const fragment = await api.generateStoryFragment(answerId, themeId);
      if (fragment.success && fragment.data) {
        storyFragments.value[themeId] = fragment.data;
      }
    } catch (fragmentError) {
      console.error('Failed to generate fragment:', fragmentError);
    }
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
        stageSampleError.value = '刚才的内容已经先收住了。您再多说一点，我再替您写成一小段。';
      } else {
        lastStageSampleKey.value = sampleKey;
      }
    } catch (_err) {
      stageSampleError.value = '内容已经先保存好了，只是这一小段暂时没生成出来。您继续聊就行。';
    } finally {
      isGeneratingStageSample.value = false;
    }
  }

  async function submitCurrentAnswer(): Promise<{ completed: boolean; answerId?: number }> {
    error.value = null;

    questionHistory.value.push({
      themeIndex: currentThemeIndex.value,
      questionIndex: currentQuestionIndex.value,
    });

    if (!isLastTheme.value) {
      moveToNextQuestion();
      persistDraft();
      return { completed: false };
    }

    isLoading.value = true;
    try {
      const saved = await api.saveAnswers(allAnswers.value);
      const answerId = saved.data?.id;
      currentAnswerId.value = answerId;
      clearPersistedProgress();
      return { completed: true, answerId };
    } catch (err: any) {
      error.value = err.message || '提交失败';
      throw err;
    } finally {
      isLoading.value = false;
    }
  }

  function reset() {
    stopAutoSave();
    interviewerId.value = defaultInterviewerId;
    questionnaireVersion.value = '';
    rawQuestions.value = [];
    questionTemplates.value = [];
    currentThemeIndex.value = 0;
    currentQuestionIndex.value = 0;
    allAnswers.value = {};
    isLoading.value = false;
    error.value = null;
    resumeNotice.value = '';
    isGeneratingStageSample.value = false;
    stageSampleText.value = '';
    stageSampleError.value = '';
    lastStageSampleKey.value = '';
    questionHistory.value = [];
    storyFragments.value = {};
    currentAnswerId.value = null;
  }

  return {
    interviewerId,
    questionTemplates,
    currentThemeIndex,
    currentQuestionIndex,
    allAnswers,
    isLoading,
    error,
    resumeNotice,
    isGeneratingStageSample,
    stageSampleText,
    stageSampleError,
    storyFragments,
    currentAnswerId,
    interviewer,
    totalThemes,
    currentTheme,
    currentQuestion,
    currentAnswer,
    answeredCount,
    totalCount,
    progress,
    progressPercent,
    canGoPrevious,
    isLastTheme,
    stagePreviewItems,
    initialize,
    setInterviewer,
    updateCurrentAnswer,
    goToPreviousQuestion,
    submitCurrentAnswer,
    refreshStageSample,
    persistDraft,
    stopAutoSave,
    generateStoryFragmentAsync,
    reset,
  };
});
