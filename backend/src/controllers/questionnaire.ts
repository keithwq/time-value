import { Response } from 'express';
import { getActiveQuestionnaire } from '../models/questionnaire';
import { saveAnswer, getAnswerByUser, submitAnswer } from '../models/answer';
import { success, error } from '../utils/response';
import { AuthRequest } from '../middleware/auth';
import { memoirQuestionnaire } from '../config/memoirQuestionnaire';
import { generateInterviewFeedback } from '../services/ai';

export async function getCurrent(_req: AuthRequest, res: Response): Promise<void> {
  try {
    const questionnaire = await getActiveQuestionnaire();

    if (questionnaire) {
      res.json(success({
        ...questionnaire,
        title: memoirQuestionnaire.title,
        description: memoirQuestionnaire.description,
        version: memoirQuestionnaire.version,
        questions: memoirQuestionnaire.questions,
      }));
      return;
    }

    res.json(success({
      id: 0,
      title: memoirQuestionnaire.title,
      description: memoirQuestionnaire.description,
      version: memoirQuestionnaire.version,
      questions: memoirQuestionnaire.questions,
      is_active: true,
      created_at: new Date(),
      updated_at: new Date(),
    }));
  } catch (err: any) {
    res.status(500).json(error(500, err.message));
  }
}

export async function getAnswers(req: AuthRequest, res: Response): Promise<void> {
  try {
    const userId = req.user!.userId;
    const questionnaire = await getActiveQuestionnaire();

    if (!questionnaire) {
      res.status(404).json(error(404, 'No active questionnaire found'));
      return;
    }

    const answer = await getAnswerByUser(userId, questionnaire.id);
    if (!answer) {
      res.status(404).json(error(404, 'No answer found'));
      return;
    }

    res.json(success(answer));
  } catch (err: any) {
    res.status(500).json(error(500, err.message));
  }
}

export async function saveAnswers(req: AuthRequest, res: Response): Promise<void> {
  try {
    const userId = req.user!.userId;
    const { answers } = req.body;

    if (!answers || typeof answers !== 'object') {
      res.status(400).json(error(400, 'Answers must be an object'));
      return;
    }

    const questionnaire = await getActiveQuestionnaire();
    if (!questionnaire) {
      res.status(404).json(error(404, 'No active questionnaire found'));
      return;
    }

    const answer = await saveAnswer(userId, questionnaire.id, answers);
    res.json(success({ id: answer.id }));
  } catch (err: any) {
    res.status(500).json(error(500, err.message));
  }
}

export async function submitAnswers(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { answer_id } = req.body;

    if (!answer_id) {
      res.status(400).json(error(400, 'answer_id is required'));
      return;
    }

    const answer = await submitAnswer(answer_id);
    res.json(success({ id: answer.id, status: answer.status }));
  } catch (err: any) {
    res.status(500).json(error(500, err.message));
  }
}

export async function generateInterviewResponse(req: AuthRequest, res: Response): Promise<void> {
  try {
    const {
      interviewer_name,
      interviewer_style,
      theme_title,
      question,
      answer,
      has_follow_up,
    } = req.body;

    if (!interviewer_name || !question || !answer) {
      res.status(400).json(error(400, 'interviewer_name, question and answer are required'));
      return;
    }

    const result = await generateInterviewFeedback({
      interviewerName: interviewer_name,
      interviewerStyle: interviewer_style,
      themeTitle: theme_title,
      question,
      answer,
      hasFollowUp: Boolean(has_follow_up),
    });

    res.json(success(result));
  } catch (err: any) {
    res.status(500).json(error(500, err.message));
  }
}
