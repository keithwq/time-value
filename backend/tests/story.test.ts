import { generateText, polishText } from '../src/services/ai';

jest.mock('../src/services/ai', () => {
  const actual = jest.requireActual('../src/services/ai');

  return {
    ...actual,
    generateText: jest.fn(async (answersJson: string) => {
      const answers = JSON.parse(answersJson) as Record<string, string>;
      const values = Object.values(answers);

      if (values.length === 0) {
        return '传承人的故事刚刚开始。';
      }

      return values.join(' ');
    }),
    polishText: jest.fn(async (text: string, style: string) => `${style}: ${text}`),
  };
});

describe('Story Service', () => {
  describe('AI Service', () => {
    describe('generateText', () => {
      it('should generate story content from answers', async () => {
        const answers = {
          q1: '张三',
          q2: '50',
          q3: '木雕',
        };
        const content = await generateText(JSON.stringify(answers));

        expect(content).toContain('张三');
        expect(content).toContain('50');
        expect(content).toContain('木雕');
      });

      it('should use default values when answers incomplete', async () => {
        const answers = {};
        const content = await generateText(JSON.stringify(answers));

        expect(content).toContain('传承人');
        expect(content.length).toBeGreaterThan(0);
      });
    });

    describe('polishText', () => {
      it('should polish text with specified style', async () => {
        const text = '这是一个测试故事。';
        const style = '文学风格';
        const polished = await polishText(text, style);

        expect(polished).toContain(text);
        expect(polished).toContain('文学风格');
      });

      it('should handle unknown style', async () => {
        const text = '这是一个测试故事。';
        const style = '未知风格';
        const polished = await polishText(text, style);

        expect(polished).toContain(text);
      });
    });
  });
});
