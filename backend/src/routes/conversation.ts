/**
 * 对话流 API 路由
 * 处理对话初始化、问题获取、回答处理等
 */

import { Router, Request, Response } from 'express';
import conversationService from '../services/conversation';
import { interviewers } from '../skills/interviewers';

const router = Router();

/**
 * POST /api/conversations/init
 * 初始化对话
 */
router.post('/init', async (req: Request, res: Response) => {
  try {
    const { userId, interviewerId } = req.body;

    if (!userId || !interviewerId) {
      return res.status(400).json({
        code: 400,
        message: 'Missing userId or interviewerId'
      });
    }

    if (!interviewers[interviewerId]) {
      return res.status(400).json({
        code: 400,
        message: `Unknown interviewer: ${interviewerId}`
      });
    }

    const result = await conversationService.initConversation(userId, interviewerId);
    const interviewer = interviewers[interviewerId];

    return res.status(200).json({
      code: 200,
      data: {
        conversationId: result.conversationId,
        firstQuestion: result.firstQuestion,
        interviewer: {
          id: interviewer.id,
          name: interviewer.name,
          avatar: interviewer.avatar,
          greeting: interviewer.greeting
        }
      }
    });
  } catch (error) {
    console.error('Error initializing conversation:', error);
    return res.status(500).json({
      code: 500,
      message: 'Internal server error'
    });
  }
});

/**
 * GET /api/conversations/:id/current
 * 获取当前问题
 */
router.get('/:id/current', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const question = await conversationService.getCurrentQuestion(id);

    return res.status(200).json({
      code: 200,
      data: {
        question
      }
    });
  } catch (error) {
    console.error('Error getting current question:', error);
    return res.status(500).json({
      code: 500,
      message: 'Internal server error'
    });
  }
});

/**
 * POST /api/conversations/:id/answer
 * 处理用户回答，生成下一个问题
 */
router.post('/:id/answer', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { answer, interviewerId } = req.body;

    if (!answer || !interviewerId) {
      return res.status(400).json({
        code: 400,
        message: 'Missing answer or interviewerId'
      });
    }

    if (!interviewers[interviewerId]) {
      return res.status(400).json({
        code: 400,
        message: `Unknown interviewer: ${interviewerId}`
      });
    }

    const result = await conversationService.processAnswer(id, answer, interviewerId);

    return res.status(200).json({
      code: 200,
      data: {
        nextQuestion: result.nextQuestion,
        interviewerResponse: result.interviewerResponse,
        followUpQuestions: result.followUpQuestions,
        isComplete: result.isComplete,
        answeredCount: result.answeredCount,
        totalCount: result.totalCount,
        answerId: result.answerId
      }
    });
  } catch (error) {
    console.error('Error processing answer:', error);
    return res.status(500).json({
      code: 500,
      message: 'Internal server error'
    });
  }
});

/**
 * GET /api/conversations/:id/status
 * 获取对话状态
 */
router.get('/:id/status', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const state = await conversationService.getConversationState(id);

    if (!state) {
      return res.status(404).json({
        code: 404,
        message: `Conversation not found: ${id}`
      });
    }

    const answeredCount = Object.keys(state.answersTree).length;
    const totalCount = 16;
    const progress = Math.round((answeredCount / totalCount) * 100);

    return res.status(200).json({
      code: 200,
      data: {
        conversationId: state.id,
        userId: state.userId,
        interviewerId: state.interviewerId,
        status: state.status,
        answeredCount,
        totalCount,
        progress,
        createdAt: state.createdAt,
        updatedAt: state.updatedAt,
        completedAt: state.completedAt
      }
    });
  } catch (error) {
    console.error('Error getting conversation status:', error);
    return res.status(500).json({
      code: 500,
      message: 'Internal server error'
    });
  }
});

/**
 * GET /api/conversations/:id
 * 获取完整的对话信息
 */
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const state = await conversationService.getConversationState(id);

    if (!state) {
      return res.status(404).json({
        code: 404,
        message: `Conversation not found: ${id}`
      });
    }

    return res.status(200).json({
      code: 200,
      data: state
    });
  } catch (error) {
    console.error('Error getting conversation:', error);
    return res.status(500).json({
      code: 500,
      message: 'Internal server error'
    });
  }
});

export default router;
