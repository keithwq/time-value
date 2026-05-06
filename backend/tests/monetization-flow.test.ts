import { createUser, deleteUser } from '../src/models/user';
import { getActiveQuestionnaire } from '../src/models/questionnaire';
import { saveAnswer, submitAnswer } from '../src/models/answer';
import { generateStory, polishStory } from '../src/services/story';
import { createOrder, markOrderPaidAndGrantEntitlement } from '../src/services/order';
import { ENTITLEMENT_TYPES, PRODUCT_CODES } from '../src/config/monetization';
import { getEntitlementSummary } from '../src/services/entitlement';
import { hashPassword } from '../src/utils/crypto';
import { closePool } from '../src/utils/db';

jest.mock('../src/services/ai', () => ({
  generateText: jest.fn(async (answersJson: string) => {
    const answers = JSON.parse(answersJson) as Record<string, string>;
    const name = answers.q1 || '传承人';

    return `${name}的故事从一次认真讲述开始。`.repeat(20);
  }),
  polishText: jest.fn(async (text: string, style: string) => `[${style}] ${text}`),
  expandText: jest.fn(
    async (text: string, entitlementType: 'theme_expansion' | 'memoir_expansion', style: string) =>
      `[${entitlementType}:${style}] ${text}`
  ),
}));

describe('Monetization flow', () => {
  let userId: number;

  afterAll(async () => {
    if (userId) {
      await deleteUser(userId);
    }

    await closePool();
  });

  it('should complete the phase-one monetization flow end to end', async () => {
    const passwordHash = await hashPassword('test123456');
    const user = await createUser(
      `13${Date.now().toString().slice(-9)}`,
      passwordHash,
      '商业化测试用户'
    );
    userId = user.id;

    const questionnaire = await getActiveQuestionnaire();
    expect(questionnaire).not.toBeNull();

    const answer = await saveAnswer(userId, questionnaire!.id, {
      q1: '张三',
      q2: '50',
      q3: '木雕',
      q4: '这是一次用于商业化闭环测试的讲述。',
    });

    const submittedAnswer = await submitAnswer(answer.id);
    expect(submittedAnswer.status).toBe('submitted');

    const storyResult = await generateStory(answer.id, userId);
    expect(storyResult.storyId).toBeGreaterThan(0);
    expect(storyResult.content.length).toBeLessThanOrEqual(1500);

    const initialSummary = await getEntitlementSummary(userId);
    expect(initialSummary.free_generation.available).toBe(true);
    expect(initialSummary.free_polish.available).toBe(true);
    expect(initialSummary.free_polish.used).toBe(false);

    const freePolishResult = await polishStory(
      storyResult.storyId,
      userId,
      '文学风格',
      ENTITLEMENT_TYPES.FREE_POLISH
    );
    expect(freePolishResult.content).toContain('[文学风格]');

    const summaryAfterFreePolish = await getEntitlementSummary(userId);
    expect(summaryAfterFreePolish.free_polish.available).toBe(false);
    expect(summaryAfterFreePolish.free_polish.used).toBe(true);

    await expect(
      polishStory(storyResult.storyId, userId, '文学风格', ENTITLEMENT_TYPES.FREE_POLISH)
    ).rejects.toMatchObject({ message: 'Free polish has already been used' });

    const themeOrder = await createOrder({
      userId,
      productCode: PRODUCT_CODES.THEME_EXPANSION,
      storyId: storyResult.storyId,
    });
    expect(themeOrder.status).toBe('pending');

    const repeatedThemeOrder = await createOrder({
      userId,
      productCode: PRODUCT_CODES.THEME_EXPANSION,
      storyId: storyResult.storyId,
    });
    expect(repeatedThemeOrder.id).toBe(themeOrder.id);

    const paidThemeOrder = await markOrderPaidAndGrantEntitlement(themeOrder.id, userId);
    expect(paidThemeOrder.status).toBe('paid');

    const repeatedPaidThemeOrder = await markOrderPaidAndGrantEntitlement(themeOrder.id, userId);
    expect(repeatedPaidThemeOrder.id).toBe(themeOrder.id);
    expect(repeatedPaidThemeOrder.status).toBe('paid');

    const summaryAfterThemePurchase = await getEntitlementSummary(userId);
    expect(summaryAfterThemePurchase.paid_entitlements).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          product_code: PRODUCT_CODES.THEME_EXPANSION,
          story_id: storyResult.storyId,
          status: 'active',
        }),
      ])
    );

    const themeExpansionResult = await polishStory(
      storyResult.storyId,
      userId,
      '职业主题',
      ENTITLEMENT_TYPES.THEME_EXPANSION
    );
    expect(themeExpansionResult.content).toContain('[theme_expansion:职业主题]');

    const summaryAfterThemeConsume = await getEntitlementSummary(userId);
    expect(
      summaryAfterThemeConsume.paid_entitlements.some(
        item =>
          item.product_code === PRODUCT_CODES.THEME_EXPANSION &&
          item.story_id === storyResult.storyId &&
          item.status === 'active'
      )
    ).toBe(false);

    await expect(
      polishStory(storyResult.storyId, userId, '职业主题', ENTITLEMENT_TYPES.THEME_EXPANSION)
    ).rejects.toMatchObject({ message: 'Entitlement not available: theme_expansion' });

    const repurchasedThemeOrder = await createOrder({
      userId,
      productCode: PRODUCT_CODES.THEME_EXPANSION,
      storyId: storyResult.storyId,
    });
    expect(repurchasedThemeOrder.id).not.toBe(themeOrder.id);
    expect(repurchasedThemeOrder.status).toBe('pending');

    const memoirOrder = await createOrder({
      userId,
      productCode: PRODUCT_CODES.MEMOIR_EXPANSION,
      storyId: storyResult.storyId,
    });
    expect(memoirOrder.status).toBe('pending');

    const paidMemoirOrder = await markOrderPaidAndGrantEntitlement(memoirOrder.id, userId);
    expect(paidMemoirOrder.status).toBe('paid');

    const memoirExpansionResult = await polishStory(
      storyResult.storyId,
      userId,
      '人生回顾',
      ENTITLEMENT_TYPES.MEMOIR_EXPANSION
    );
    expect(memoirExpansionResult.content).toContain('[memoir_expansion:人生回顾]');

    await expect(
      polishStory(storyResult.storyId, userId, '人生回顾', ENTITLEMENT_TYPES.MEMOIR_EXPANSION)
    ).rejects.toMatchObject({ message: 'Entitlement not available: memoir_expansion' });
  });
});
