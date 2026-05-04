import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import * as api from '@/services/api';
import { getDraftAnswers, setDraftAnswers, clearDraftAnswers } from '@/utils/storage';
import { questionTemplates } from '@/data/question-templates';
import type { Question, NestedQuestion, AnswerNode, CardState } from '@/types/question';

export const useQuestionnaireStore = defineStore('questionnaire', () => {
  // ─── 核心状态 ───

  /** 12 个主题卡片 */
  const themes = ref<Question[]>(questionTemplates as unknown as Question[]);
  /** 树形回答：questionId → AnswerNode */
  const answerTree = ref<Record<string, AnswerNode>>({});
  /** 每个卡片的展开/折叠状态 */
  const cardStates = ref<Record<string, CardState>>({});
  /** 每个卡片的展开深度（用户手动展开了几层） */
  const expandDepths = ref<Record<string, number>>({});

  const isLoading = ref(false);
  const error = ref<string | null>(null);
  const status = ref<'draft' | 'submitted'>('draft');

  // ✨ 新增：故事片段相关状态
  const storyFragments = ref<Record<string, any>>({});
  const currentAnswerId = ref<number | null>(null);

  // ─── 计算属性 ───

  /** 已回答的主题数 */
  const answeredCount = computed(() =>
    themes.value.filter(t => answerTree.value[t.id]?.selectedValues?.length > 0).length
  );

  const totalCount = computed(() => themes.value.length);

  const progress = computed(() =>
    totalCount.value === 0 ? 0 : Math.round((answeredCount.value / totalCount.value) * 100)
  );

  const isDraft = computed(() => status.value === 'draft');
  const isCompleted = computed(() => answeredCount.value >= totalCount.value);

  // ─── 状态管理 ───

  function initCardStates() {
    for (const theme of themes.value) {
      if (!cardStates.value[theme.id]) {
        cardStates.value[theme.id] = { questionId: theme.id, expanded: true, answered: false };
      }
      if (expandDepths.value[theme.id] === undefined) {
        expandDepths.value[theme.id] = 0;
      }
    }
  }

  /** 切换卡片的展开/折叠 */
  function toggleExpand(themeId: string) {
    const state = cardStates.value[themeId];
    if (state) {
      state.expanded = !state.expanded;
    }
  }

  /** 增加展开深度（展开更深一层追问） */
  function expandDeeper(themeId: string) {
    if (expandDepths.value[themeId] === undefined) {
      expandDepths.value[themeId] = 0;
    }
    expandDepths.value[themeId]++;
  }

  /** 减少展开深度（收拢追问） */
  function collapseDeeper(themeId: string) {
    if (expandDepths.value[themeId] !== undefined && expandDepths.value[themeId] > 0) {
      expandDepths.value[themeId]--;
    }
  }

  // ─── 回答管理 ───

  /** 保存一个节点的回答 */
  function saveAnswer(nodeId: string, answer: AnswerNode) {
    answerTree.value[nodeId] = answer;
    saveDraft();

    // 更新卡片状态
    const theme = findThemeByNodeId(nodeId);
    if (theme && answer.selectedValues.length > 0) {
      const state = cardStates.value[theme.id];
      if (state) {
        state.answered = true;
      }
    }

    // ✨ 新增：生成故事片段（异步，不阻塞UI）
    if (theme && currentAnswerId.value) {
      generateStoryFragmentAsync(currentAnswerId.value, theme.id);
    }
  }

  // ✨ 新增：异步生成故事片段
  async function generateStoryFragmentAsync(answerId: number, themeId: string) {
    try {
      const fragment = await api.generateStoryFragment(answerId, themeId);
      if (fragment.success && fragment.data) {
        storyFragments.value[themeId] = fragment.data;
        // 触发事件，让UI显示片段
        emit('fragment-generated', fragment.data);
      }
    } catch (err) {
      console.error('Failed to generate fragment:', err);
      // 静默失败，不中断用户流程
    }
  }

  /** 根据任意 nodeId 找到所属的 theme */
  function findThemeByNodeId(nodeId: string): Question | undefined {
    for (const theme of themes.value) {
      if (theme.id === nodeId) return theme;
      for (const opt of theme.options) {
        const found = searchInNested(nodeId, opt.followupQuestions);
        if (found) return theme;
      }
    }
    return undefined;
  }

  function searchInNested(nodeId: string, questions?: NestedQuestion[]): boolean {
    if (!questions) return false;
    for (const q of questions) {
      if (q.id === nodeId) return true;
      for (const opt of q.options) {
        if (searchInNested(nodeId, opt.followupQuestions)) return true;
      }
    }
    return false;
  }

  /** 获取某个节点的已回答子节点 */
  function getChildAnswers(parentId: string): AnswerNode[] {
    return Object.values(answerTree.value).filter(
      a => a.questionId.startsWith(parentId) && a.selectedValues.length > 0
    );
  }

  /** 清空某个节点及其子节点的回答 */
  function clearNodeAnswers(nodeId: string) {
    const node = answerTree.value[nodeId];
    if (node?.children) {
      for (const childKey in node.children) {
        for (const child of node.children[childKey]) {
          clearNodeAnswers(child.questionId);
        }
      }
    }
    delete answerTree.value[nodeId];
    saveDraft();
  }

  // ─── 数据加载和提交 ───

  function setError(message: string | null) {
    error.value = message;
  }

  async function fetchQuestionnaire() {
    isLoading.value = true;
    error.value = null;

    try {
      // 先尝试从 API 获取（未来服务端提供题库时）
      // 当前使用本地 question-templates.ts
      loadDraft();
      initCardStates();
    } catch (err: any) {
      error.value = err.message || '获取问卷失败';
      throw err;
    } finally {
      isLoading.value = false;
    }
  }

  function loadDraft() {
    const draft = getDraftAnswers();
    if (draft) {
      if (draft.answerTree) answerTree.value = draft.answerTree;
      if (draft.cardStates) cardStates.value = draft.cardStates;
      if (draft.expandDepths) expandDepths.value = draft.expandDepths;
    }
  }

  function saveDraft() {
    setDraftAnswers({
      answerTree: answerTree.value,
      cardStates: cardStates.value,
      expandDepths: expandDepths.value,
    });
  }

  function clearDraft() {
    answerTree.value = {};
    cardStates.value = {};
    expandDepths.value = {};
    clearDraftAnswers();
  }

  /** 将所有回答展平为 API 格式 */
  function flattenAnswers(): Record<string, any> {
    const flat: Record<string, any> = {};
    for (const [id, node] of Object.entries(answerTree.value)) {
      flat[id] = {
        selectedOptions: node.selectedValues,
        textDetail: node.textDetail,
        customValue: node.customValue,
        nestedAnswers: node.children || {},
      };
    }
    return flat;
  }

  async function submitAnswers() {
    isLoading.value = true;
    error.value = null;

    try {
      const flatAnswers = flattenAnswers();
      const saved = await api.saveAnswers(flatAnswers);

      if (!saved.success || !saved.data?.id) {
        throw new Error(saved.error || '保存回答失败');
      }

      const result = await api.submitAnswers(saved.data.id);

      if (!result.success) {
        throw new Error(result.error || '提交失败');
      }

      status.value = 'submitted';
      clearDraft();

      return result.data;
    } catch (err: any) {
      error.value = err.message || '提交失败';
      throw err;
    } finally {
      isLoading.value = false;
    }
  }

  function reset() {
    answerTree.value = {};
    cardStates.value = {};
    expandDepths.value = {};
    status.value = 'draft';
    error.value = null;
    clearDraft();
  }

  return {
    // 状态
    themes,
    answerTree,
    cardStates,
    expandDepths,
    isLoading,
    error,
    status,
    storyFragments,
    currentAnswerId,
    // 计算属性
    answeredCount,
    totalCount,
    progress,
    isDraft,
    isCompleted,
    // 状态管理
    initCardStates,
    toggleExpand,
    expandDeeper,
    collapseDeeper,
    // 回答管理
    saveAnswer,
    clearNodeAnswers,
    getChildAnswers,
    findThemeByNodeId,
    // 数据操作
    fetchQuestionnaire,
    loadDraft,
    saveDraft,
    clearDraft,
    submitAnswers,
    reset,
    setError,
    // ✨ 新增：故事片段生成
    generateStoryFragmentAsync,
  };
});
