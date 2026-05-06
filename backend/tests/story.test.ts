import { generateText, polishText } from '../src/services/ai';

describe('Story Service', () => {
  describe('AI Service', () => {
    describe('generateText', () => {
      it('fails clearly when AI service is unavailable', async () => {
        const answers = {
          q1: '张三',
          q2: '50',
          q3: '木雕',
        };

        await expect(generateText(JSON.stringify(answers))).rejects.toThrow();
      });

      it('also fails clearly when answers are incomplete', async () => {
        await expect(generateText(JSON.stringify({}))).rejects.toThrow();
      });
    });

    describe('polishText', () => {
      it('fails clearly when polish AI is unavailable', async () => {
        await expect(polishText('这是一个测试故事。', '文学风格')).rejects.toThrow();
      });

      it('fails clearly for unknown style too', async () => {
        await expect(polishText('这是一个测试故事。', '未知风格')).rejects.toThrow();
      });
    });
  });
});
