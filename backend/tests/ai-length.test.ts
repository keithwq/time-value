import { normalizeFreeDraftLength } from '../src/services/ai';

describe('AI free draft normalization', () => {
  it('should keep content unchanged when already within target range', () => {
    const content = '甲'.repeat(1300);

    const result = normalizeFreeDraftLength(content, '测试素材');

    expect(result.length).toBe(1300);
    expect(result).toBe(content);
  });

  it('should trim content down to 1500 characters when too long', () => {
    const content = '乙'.repeat(1700);

    const result = normalizeFreeDraftLength(content, '测试素材');

    expect(result.length).toBe(1500);
  });

  it('should expand short content up into the free draft range', () => {
    const content = '丙'.repeat(200);

    const result = normalizeFreeDraftLength(content, '人物成长经历');

    expect(result.length).toBeGreaterThanOrEqual(1200);
    expect(result.length).toBeLessThanOrEqual(1500);
    expect(result).toContain('人物成长经历');
  });
});
