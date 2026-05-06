import express, { Express, Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';

import { requestLogger, errorLogger } from './middleware/logger';
import { errorHandler } from './middleware/error';
import { authRateLimiter, apiRateLimiter, generateRateLimiter } from './middleware/rateLimit';

import authRoutes from './routes/auth';
import questionnaireRoutes from './routes/questionnaire';
import storyRoutes from './routes/story';
import storyFragmentRoutes from './routes/storyFragment';
import supplementRoutes from './routes/supplement';
import shareRoutes from './routes/share';
import userRoutes from './routes/user';
import conversationRoutes from './routes/conversation';
import orderRoutes from './routes/order';

import { queryOne } from './utils/db';

dotenv.config();

const app: Express = express();

app.use(helmet());
app.use(cors({
  origin: process.env.CORS_ORIGIN || '*',
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(requestLogger);

app.get('/health', async (_req: Request, res: Response) => {
  try {
    await queryOne('SELECT 1');
    res.json({ code: 0, message: 'ok', database: 'connected' });
  } catch (err) {
    res.status(503).json({ code: 503, message: 'Database unavailable', database: 'disconnected' });
  }
});

app.use('/api/auth', authRateLimiter);
app.use('/api', apiRateLimiter);
app.use('/api/stories/generate', generateRateLimiter);

app.use('/api/auth', authRoutes);
app.use('/api', questionnaireRoutes);
app.use('/api', storyRoutes);
app.use('/api', storyFragmentRoutes);
app.use('/api', supplementRoutes);
app.use('/api', shareRoutes);
app.use('/api', userRoutes);
app.use('/api', orderRoutes);
app.use('/api/conversations', conversationRoutes);

app.use(errorLogger);
app.use(errorHandler);

export default app;
