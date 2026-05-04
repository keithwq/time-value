/**
 * 对话流服务
 * 管理对话状态、生成下一个问题、处理用户回答
 */

import { v4 as uuidv4 } from 'uuid';
import {
  ConversationState,
  ConversationNode,
  ConversationMessage,
  ConversationResponse,
} from '../models/conversationFlow';
import { interviewers } from '../skills/interviewers';
import * as db from '../utils/db';

class ConversationService {
  /**
   * 初始化对话
   */
  async initConversation(
    userId: string,
    interviewerId: string
  ): Promise<{ conversationId: string; firstQuestion: ConversationNode }> {
    const conversationId = uuidv4();
    const interviewer = interviewers[interviewerId as keyof typeof interviewers];

    if (!interviewer) {
      throw new Error(`Unknown interviewer: ${interviewerId}`);
    }

    // 获取第一个问题（t1_profile）
    const firstQuestion = this.getFirstQuestion();

    // 创建对话状态
    const state: ConversationState = {
      id: conversationId,
      userId,
      interviewerId,
      currentNodeId: firstQuestion.id,
      history: [],
      answersTree: {},
      status: 'active',
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    // 保存到数据库
    await this.saveConversationState(state);

    return {
      conversationId,
      firstQuestion,
    };
  }

  /**
   * 获取当前问题
   */
  async getCurrentQuestion(conversationId: string): Promise<ConversationNode> {
    const state = await this.getConversationState(conversationId);
    if (!state) {
      throw new Error(`Conversation not found: ${conversationId}`);
    }

    const question = this.getQuestionById(state.currentNodeId);
    if (!question) {
      throw new Error(`Question not found: ${state.currentNodeId}`);
    }

    return question;
  }

  /**
   * 处理用户回答，生成下一个问题
   */
  async processAnswer(
    conversationId: string,
    answer: string,
    interviewerId: string
  ): Promise<ConversationResponse> {
    const state = await this.getConversationState(conversationId);
    if (!state) {
      throw new Error(`Conversation not found: ${conversationId}`);
    }

    const interviewer = interviewers[interviewerId as keyof typeof interviewers];
    if (!interviewer) {
      throw new Error(`Unknown interviewer: ${interviewerId}`);
    }

    const currentQuestion = this.getQuestionById(state.currentNodeId);
    if (!currentQuestion) {
      throw new Error(`Question not found: ${state.currentNodeId}`);
    }

    // 生成采访者的回应
    const interviewerResponse = await interviewer.generateNextQuestion(
      answer,
      state.history,
      { currentQuestion }
    );

    // 添加到历史记录
    const message: ConversationMessage = {
      nodeId: currentQuestion.id,
      question: currentQuestion.content,
      answer,
      timestamp: Date.now(),
      interviewerResponse,
    };
    state.history.push(message);

    // 更新树形答案结构
    state.answersTree[currentQuestion.id] = {
      customValue: answer,
      selectedOptions: [],
      textDetail: '',
      nestedAnswers: {},
    };

    // 确定下一个问题
    let nextNodeId = currentQuestion.defaultNext || 't2_craft';
    if (currentQuestion.branches) {
      for (const branch of currentQuestion.branches) {
        if (branch.condition(answer)) {
          nextNodeId = branch.nextNodeId;
          break;
        }
      }
    }

    const nextQuestion = this.getQuestionById(nextNodeId);
    if (!nextQuestion) {
      throw new Error(`Next question not found: ${nextNodeId}`);
    }

    // 检查是否完成（所有 16 个主题都回答了）
    const answeredCount = Object.keys(state.answersTree).length;
    const totalCount = 16;
    const isComplete = answeredCount >= totalCount;

    // 更新状态
    state.currentNodeId = nextNodeId;
    state.updatedAt = Date.now();
    if (isComplete) {
      state.status = 'completed';
      state.completedAt = Date.now();
    }

    await this.saveConversationState(state);

    // 如果完成，保存为答案记录
    let answerId: string | undefined;
    if (isComplete) {
      answerId = await this.convertToAnswer(state);
    }

    return {
      nextQuestion,
      interviewerResponse,
      isComplete,
      answeredCount,
      totalCount,
      answerId,
    };
  }

  /**
   * 保存对话状态
   */
  async saveConversationState(state: ConversationState): Promise<void> {
    const query = `
      INSERT INTO conversations (id, user_id, interviewer_id, current_node_id, history, answers_tree, status, created_at, updated_at, completed_at)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      ON CONFLICT (id) DO UPDATE SET
        current_node_id = $4,
        history = $5,
        answers_tree = $6,
        status = $7,
        updated_at = $9,
        completed_at = $10
    `;

    await db.query(query, [
      state.id,
      state.userId,
      state.interviewerId,
      state.currentNodeId,
      JSON.stringify(state.history),
      JSON.stringify(state.answersTree),
      state.status,
      state.createdAt,
      state.updatedAt,
      state.completedAt,
    ]);
  }

  /**
   * 获取对话状态
   */
  async getConversationState(conversationId: string): Promise<ConversationState | null> {
    const query = `
      SELECT * FROM conversations WHERE id = $1
    `;

    const result = await db.query(query, [conversationId]);
    if (result.length === 0) {
      return null;
    }

    const row = result[0];
    return {
      id: row.id,
      userId: row.user_id,
      interviewerId: row.interviewer_id,
      currentNodeId: row.current_node_id,
      history: JSON.parse(row.history),
      answersTree: JSON.parse(row.answers_tree),
      status: row.status,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      completedAt: row.completed_at,
    };
  }

  /**
   * 将对话转换为答案记录
   */
  private async convertToAnswer(state: ConversationState): Promise<string> {
    // 获取当前问卷 ID（假设总是使用最新的问卷）
    const questionnaireQuery = `
      SELECT id FROM questionnaires WHERE is_active = true ORDER BY created_at DESC LIMIT 1
    `;
    const questionnaires = await db.query(questionnaireQuery);
    const questionnaireId = questionnaires.length > 0 ? questionnaires[0].id : 1;

    const query = `
      INSERT INTO answers (user_id, questionnaire_id, answers, status, created_at, updated_at)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id
    `;

    const result = await db.query(query, [
      state.userId, // 用户 ID
      questionnaireId, // 问卷 ID
      JSON.stringify(state.answersTree), // 答案数据
      'submitted', // 状态
      Date.now(), // 创建时间
      Date.now(), // 更新时间
    ]);

    return result[0].id.toString();
  }

  /**
   * 获取第一个问题
   */
  private getFirstQuestion(): ConversationNode {
    return {
      id: 't1_profile',
      type: 'question',
      content: '您希望我们在故事里怎么称呼您？',
      hint: '真名、笔名、大家习惯叫的名字都可以。这篇故事的主角是您。',
      category: 'opening',
      defaultNext: 't2_craft',
    };
  }

  /**
   * 根据 ID 获取问题
   */
  private getQuestionById(id: string): ConversationNode | null {
    // 这里应该从数据库或配置中获取问题
    // 暂时返回一个简单的实现
    const questions: Record<string, ConversationNode> = {
      t1_profile: {
        id: 't1_profile',
        type: 'question',
        content: '您希望我们在故事里怎么称呼您？',
        hint: '真名、笔名、大家习惯叫的名字都可以。这篇故事的主角是您。',
        category: 'opening',
        defaultNext: 't2_craft',
      },
      t2_craft: {
        id: 't2_craft',
        type: 'question',
        content: '您从事什么手艺或工作？',
        hint: '可以是传统手艺、现代职业，或者您最擅长的事。',
        category: 'opening',
        defaultNext: 't3_family',
      },
      t3_family: {
        id: 't3_family',
        type: 'question',
        content: '聊聊您的家庭吧。',
        hint: '父母、兄弟姐妹、或者您最亲近的人。',
        category: 'opening',
        defaultNext: 't4_hometown',
      },
      t4_hometown: {
        id: 't4_hometown',
        type: 'question',
        content: '您长大的地方是什么样的？',
        hint: '山里、农村、城市、水边...您最记得什么？',
        category: 'opening',
        defaultNext: 't5_education',
      },
      t5_education: {
        id: 't5_education',
        type: 'question',
        content: '聊聊您上学的时候吧。',
        hint: '学校生活是很多人记忆里最鲜活的几年。',
        category: 'journey',
        defaultNext: 't6_learning',
      },
      t6_learning: {
        id: 't6_learning',
        type: 'question',
        content: '您是怎么学会这门手艺的？',
        hint: '跟谁学的？用了多久？最难的是什么？',
        category: 'journey',
        defaultNext: 't7_challenge',
      },
      t7_challenge: {
        id: 't7_challenge',
        type: 'question',
        content: '在这条路上，您遇到过什么困难或挑战？',
        hint: '可能是技术上的、经济上的、或者来自周围的压力。',
        category: 'journey',
        defaultNext: 't8_achievement',
      },
      t8_achievement: {
        id: 't8_achievement',
        type: 'question',
        content: '您最骄傲的成就是什么？',
        hint: '可能是一件作品、一个时刻、或者一个决定。',
        category: 'journey',
        defaultNext: 't9_change',
      },
      t9_change: {
        id: 't9_change',
        type: 'question',
        content: '这些年，您的手艺或工作有什么变化？',
        hint: '技术变了？市场变了？您自己的想法变了？',
        category: 'journey',
        defaultNext: 't10_meaning',
      },
      t10_meaning: {
        id: 't10_meaning',
        type: 'question',
        content: '这门手艺对您意味着什么？',
        hint: '是生计？是热爱？是传承？还是其他？',
        category: 'journey',
        defaultNext: 't11_present',
      },
      t11_present: {
        id: 't11_present',
        type: 'question',
        content: '现在，您的生活是什么样的？',
        hint: '日常的工作、生活、家庭...您现在最关心什么？',
        category: 'present',
        defaultNext: 't12_inheritance',
      },
      t12_inheritance: {
        id: 't12_inheritance',
        type: 'question',
        content: '您想把这门手艺传给谁？',
        hint: '孩子？学徒？还是希望有人来学？',
        category: 'present',
        defaultNext: 't13_identity',
      },
      t13_identity: {
        id: 't13_identity',
        type: 'question',
        content: '您怎么看待自己的身份？',
        hint: '您是手艺人？艺术家？工作者？还是其他？',
        category: 'present',
        defaultNext: 't14_future',
      },
      t14_future: {
        id: 't14_future',
        type: 'question',
        content: '您对未来有什么期待或担忧？',
        hint: '关于您的手艺、您的生活、或者这个时代。',
        category: 'present',
        defaultNext: 't15_legacy',
      },
      t15_legacy: {
        id: 't15_legacy',
        type: 'question',
        content: '您想留下什么？',
        hint: '作品？故事？经验？还是对后人的期许？',
        category: 'blessing',
        defaultNext: 't16_message',
      },
      t16_message: {
        id: 't16_message',
        type: 'question',
        content: '如果有年轻人想学您的手艺，您想对他们说什么？',
        hint: '鼓励？建议？警告？或者您的人生智慧？',
        category: 'blessing',
        defaultNext: undefined,
      },
    };

    return questions[id] || null;
  }
}

export default new ConversationService();
