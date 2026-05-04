/**
 * 对话流服务测试
 */

import conversationService from '../services/conversation';
import * as db from '../utils/db';
import { interviewers } from '../skills/interviewers';

// Mock 数据库
jest.mock('../utils/db');

describe('ConversationService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('initConversation', () => {
    it('should initialize a conversation with first question', async () => {
      const userId = 'test-user-123';
      const interviewerId = 'zhanglaoshi';

      // Mock 数据库保存
      (db.query as jest.Mock).mockResolvedValue([]);

      const result = await conversationService.initConversation(userId, interviewerId);

      expect(result.conversationId).toBeDefined();
      expect(result.firstQuestion).toBeDefined();
      expect(result.firstQuestion.id).toBe('t1_profile');
      expect(result.firstQuestion.content).toContain('怎么称呼您');
    });

    it('should throw error for unknown interviewer', async () => {
      const userId = 'test-user-123';
      const interviewerId = 'unknown-interviewer';

      await expect(
        conversationService.initConversation(userId, interviewerId)
      ).rejects.toThrow('Unknown interviewer');
    });
  });

  describe('getCurrentQuestion', () => {
    it('should return current question', async () => {
      const conversationId = 'test-conversation-123';
      const mockState = {
        id: conversationId,
        user_id: 'test-user',
        interviewer_id: 'zhanglaoshi',
        current_node_id: 't1_profile',
        history: '[]',
        answers_tree: '{}',
        status: 'active',
        created_at: Date.now(),
        updated_at: Date.now(),
        completed_at: null,
      };

      (db.query as jest.Mock).mockResolvedValue([mockState]);

      const question = await conversationService.getCurrentQuestion(conversationId);

      expect(question).toBeDefined();
      expect(question.id).toBe('t1_profile');
    });

    it('should throw error for non-existent conversation', async () => {
      const conversationId = 'non-existent';

      (db.query as jest.Mock).mockResolvedValue([]);

      await expect(
        conversationService.getCurrentQuestion(conversationId)
      ).rejects.toThrow('Conversation not found');
    });
  });

  describe('processAnswer', () => {
    it('should process answer and return next question', async () => {
      const conversationId = 'test-conversation-123';
      const answer = '我叫李蛋';
      const interviewerId = 'zhanglaoshi';

      const mockState = {
        id: conversationId,
        user_id: 'test-user',
        interviewer_id: interviewerId,
        current_node_id: 't1_profile',
        history: '[]',
        answers_tree: '{}',
        status: 'active',
        created_at: Date.now(),
        updated_at: Date.now(),
        completed_at: null,
      };

      (db.query as jest.Mock).mockResolvedValue([mockState]);

      // Mock interviewer response
      const mockInterviewer = interviewers[interviewerId];
      jest.spyOn(mockInterviewer, 'generateNextQuestion').mockResolvedValue('这是一个很有意思的名字。');

      const result = await conversationService.processAnswer(conversationId, answer, interviewerId);

      expect(result.nextQuestion).toBeDefined();
      expect(result.nextQuestion.id).toBe('t2_craft');
      expect(result.interviewerResponse).toBeDefined();
      expect(result.isComplete).toBe(false);
      expect(result.answeredCount).toBe(1);
      expect(result.totalCount).toBe(16);
    });

    it('should mark conversation as complete after 16 answers', async () => {
      const conversationId = 'test-conversation-123';
      const answer = '我想对年轻人说，坚持很重要。';
      const interviewerId = 'zhanglaoshi';

      // Create a state with 15 answers already
      const answersTree: Record<string, any> = {};
      for (let i = 1; i <= 15; i++) {
        answersTree[`t${i}_answer`] = { customValue: `answer ${i}` };
      }

      const mockState = {
        id: conversationId,
        user_id: 'test-user',
        interviewer_id: interviewerId,
        current_node_id: 't16_message',
        history: '[]',
        answers_tree: JSON.stringify(answersTree),
        status: 'active',
        created_at: Date.now(),
        updated_at: Date.now(),
        completed_at: null,
      };

      (db.query as jest.Mock).mockResolvedValue([mockState]);

      const mockInterviewer = interviewers[interviewerId];
      jest.spyOn(mockInterviewer, 'generateNextQuestion').mockResolvedValue('谢谢您的分享。');

      const result = await conversationService.processAnswer(conversationId, answer, interviewerId);

      expect(result.isComplete).toBe(true);
      expect(result.answeredCount).toBe(16);
      expect(result.answerId).toBeDefined();
    });
  });

  describe('getConversationState', () => {
    it('should retrieve conversation state', async () => {
      const conversationId = 'test-conversation-123';
      const mockState = {
        id: conversationId,
        user_id: 'test-user',
        interviewer_id: 'zhanglaoshi',
        current_node_id: 't1_profile',
        history: '[]',
        answers_tree: '{}',
        status: 'active',
        created_at: Date.now(),
        updated_at: Date.now(),
        completed_at: null,
      };

      (db.query as jest.Mock).mockResolvedValue([mockState]);

      const state = await conversationService.getConversationState(conversationId);

      expect(state).toBeDefined();
      expect(state?.id).toBe(conversationId);
      expect(state?.status).toBe('active');
    });

    it('should return null for non-existent conversation', async () => {
      const conversationId = 'non-existent';

      (db.query as jest.Mock).mockResolvedValue([]);

      const state = await conversationService.getConversationState(conversationId);

      expect(state).toBeNull();
    });
  });

  describe('Interviewer Skills', () => {
    it('should have all 4 interviewers defined', () => {
      expect(interviewers.wensu).toBeDefined();
      expect(interviewers.jingje).toBeDefined();
      expect(interviewers.zhanglaoshi).toBeDefined();
      expect(interviewers.xiaoyun).toBeDefined();
    });

    it('should have correct interviewer properties', () => {
      const interviewer = interviewers.zhanglaoshi;

      expect(interviewer.id).toBe('zhanglaoshi');
      expect(interviewer.name).toBe('张老师');
      expect(interviewer.greeting).toBeDefined();
      expect(interviewer.systemPrompt).toBeDefined();
      expect(interviewer.examples).toBeDefined();
      expect(interviewer.examples.length).toBeGreaterThan(0);
      expect(typeof interviewer.generateNextQuestion).toBe('function');
      expect(typeof interviewer.generateFollowUp).toBe('function');
    });
  });

  describe('Question Flow', () => {
    it('should follow correct question sequence', () => {
      // t1_profile -> t2_craft -> t3_family -> ... -> t16_message
      const expectedSequence = [
        't1_profile',
        't2_craft',
        't3_family',
        't4_hometown',
        't5_education',
        't6_learning',
        't7_challenge',
        't8_achievement',
        't9_change',
        't10_meaning',
        't11_present',
        't12_inheritance',
        't13_identity',
        't14_future',
        't15_legacy',
        't16_message',
      ];

      let currentId = 't1_profile';
      for (let i = 0; i < expectedSequence.length - 1; i++) {
        expect(currentId).toBe(expectedSequence[i]);
        // Get next question
        const question = (conversationService as any).getQuestionById(currentId);
        expect(question).toBeDefined();
        currentId = question.defaultNext || 't2_craft';
      }
    });
  });
});
