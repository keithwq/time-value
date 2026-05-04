/**
 * 对话流数据模型
 * 支持动态生成下一个问题的对话引擎
 */

export interface ConversationNode {
  id: string;                    // 问题 ID（如 t1_profile）
  type: 'question' | 'end';      // 问题或结束
  content: string;               // 问题内容
  hint?: string;                 // 提示
  category?: string;             // 分类（如 opening, journey, present, blessing）

  // 动态分支逻辑
  branches?: {
    condition: (answer: string) => boolean;  // 条件判断
    nextNodeId: string;                      // 下一个问题 ID
    followUpQuestions?: string[];            // 追问列表
  }[];

  defaultNext?: string;          // 默认下一个问题
}

export interface ConversationMessage {
  nodeId: string;
  question: string;
  answer: string;
  timestamp: number;
  interviewerResponse?: string;  // 采访者的回应
}

export interface ConversationState {
  id: string;                    // 对话 ID
  userId: string;
  interviewerId: string;         // 采访者 ID（wensu/jingje/zhanglaoshi/xiaoyun）
  currentNodeId: string;
  history: ConversationMessage[];
  answersTree: Record<string, any>;  // 兼容旧的树形结构
  status: 'active' | 'completed' | 'abandoned';
  createdAt: number;
  updatedAt: number;
  completedAt?: number;
}

export interface InterviewerSkill {
  id: string;                    // wensu/jingje/zhanglaoshi/xiaoyun
  name: string;
  avatar?: string;
  greeting: string;              // 开场白
  description: string;           // 描述
  style: string;                 // 风格

  systemPrompt: string;          // 采访者的 system prompt
  examples: Array<{              // Few-shot 示例
    question: string;
    response: string;
  }>;

  // 采访者特定的逻辑
  generateNextQuestion(
    currentAnswer: string,
    conversationHistory: ConversationMessage[],
    context: any
  ): Promise<string>;

  generateFollowUp(
    answer: string,
    questionContext: any
  ): Promise<string[]>;
}

export interface ConversationResponse {
  nextQuestion: ConversationNode;
  interviewerResponse: string;   // 采访者的回应
  followUpQuestions?: string[];
  isComplete: boolean;
  answeredCount: number;
  totalCount: number;
  answerId?: string;             // 如果完成，返回 answerId
}

export interface ConversationInitRequest {
  userId: string;
  interviewerId: string;
}

export interface ConversationInitResponse {
  conversationId: string;
  firstQuestion: ConversationNode;
  interviewer: {
    name: string;
    avatar?: string;
    greeting: string;
  };
}

export interface ConversationAnswerRequest {
  answer: string;
  interviewerId: string;
}
