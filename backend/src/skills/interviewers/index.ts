/**
 * 采访者 Skill 配置
 * 4 个采访者的定义和导出
 */

import { InterviewerSkill } from '../../models/conversationFlow';
import { wensu } from './wensu';
import { jingje } from './jingje';
import { zhanglaoshi } from './zhanglaoshi';
import { xiaoyun } from './xiaoyun';

export const interviewers: Record<string, InterviewerSkill> = {
  wensu,
  jingje,
  zhanglaoshi,
  xiaoyun,
};

export { wensu, jingje, zhanglaoshi, xiaoyun };
