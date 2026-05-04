import { Router } from 'express';
import { generateFragment, generateStagePreview } from '../controllers/storyFragment';
import { authMiddleware } from '../middleware/auth';

const router = Router();

// 生成故事片段
router.post('/fragments', authMiddleware, generateFragment);
router.post('/stage-preview', authMiddleware, generateStagePreview);
router.post('/stories/stage-preview', authMiddleware, generateStagePreview);

export default router;
