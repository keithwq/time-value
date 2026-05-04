// ============================================================
// time_value 嵌套题库类型定义
// 参考 time_echo 的 parent/child 模式
// ============================================================

export type AnswerMode = 'single' | 'multi' | 'text' | 'hybrid';
export type DraftImportance = 'core' | 'reserve' | 'expansion';

/** 选项可以携带子问题 */
export interface QuestionOption {
  label: string;
  value: string;
  allowCustom?: boolean;
  followupQuestions?: NestedQuestion[];
}

/** 嵌套子问题（每个子问题自己也有选项，选项又可以带更深的子问题） */
export interface NestedQuestion {
  id: string;
  content: string;
  hint?: string;
  answerMode: AnswerMode;
  options: QuestionOption[];
  allowTextDetails?: boolean;
  required?: boolean;
}

/** 顶层问题（一个主题卡片） */
export interface Question {
  id: string;
  title: string;
  content: string;
  hint?: string;
  answerMode: AnswerMode;
  options: QuestionOption[];
  stageTag: string;
  draftImportance: DraftImportance;
}

/** 树形回答结构 */
export interface AnswerNode {
  questionId: string;
  selectedValues: string[];
  textDetail?: string;
  customValue?: string;
  // ✨ 新增：多选模式下为每个选项维护独立的自定义值
  customValueMap?: Record<string, string>;
  children: Record<string, AnswerNode[]>;  // 选项触发的子回答
}

/** 扁平化的问卷进度状态 */
export interface CardState {
  questionId: string;
  expanded: boolean;
  answered: boolean;
}
