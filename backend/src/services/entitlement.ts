import {
  ENTITLEMENT_TYPES,
  EntitlementType,
  FREE_DRAFT_MAX_CHARS,
  FREE_POLISH_BENEFIT_CODE,
  PRODUCT_CODES,
  ProductCode,
} from '../config/monetization';
import { getStoryById } from '../models/story';
import { getUsedFreeBenefit } from '../models/userFreeBenefit';
import { getActiveUserPurchase, listUserPurchases, UserPurchase } from '../models/userPurchase';

export interface EntitlementSummary {
  free_generation: {
    available: boolean;
  };
  free_polish: {
    available: boolean;
    used: boolean;
    max_story_chars: number;
  };
  paid_entitlements: Array<{
    product_code: ProductCode;
    story_id: number;
    status: UserPurchase['status'];
  }>;
}

export interface EntitlementAccess {
  type: EntitlementType;
  purchaseId?: number;
}

export async function getEntitlementSummary(userId: number): Promise<EntitlementSummary> {
  const [freePolishUsage, purchases] = await Promise.all([
    getUsedFreeBenefit(userId, FREE_POLISH_BENEFIT_CODE),
    listUserPurchases(userId),
  ]);

  return {
    free_generation: {
      available: true,
    },
    free_polish: {
      available: !freePolishUsage,
      used: Boolean(freePolishUsage),
      max_story_chars: FREE_DRAFT_MAX_CHARS,
    },
    paid_entitlements: purchases.map(purchase => ({
      product_code: purchase.product_code,
      story_id: purchase.story_id,
      status: purchase.status,
    })),
  };
}

export async function assertStoryEntitlement(
  userId: number,
  storyId: number,
  entitlementType: EntitlementType
): Promise<EntitlementAccess> {
  const story = await getStoryById(storyId);
  if (!story) {
    const err = new Error('Story not found');
    (err as Error & { code?: number }).code = 404;
    throw err;
  }

  if (story.user_id !== userId) {
    const err = new Error('Forbidden: You can only access your own stories');
    (err as Error & { code?: number }).code = 403;
    throw err;
  }

  if (entitlementType === ENTITLEMENT_TYPES.FREE_POLISH) {
    const usedBenefit = await getUsedFreeBenefit(userId, FREE_POLISH_BENEFIT_CODE);
    if (usedBenefit) {
      const err = new Error('Free polish has already been used');
      (err as Error & { code?: number }).code = 409;
      throw err;
    }

    if (story.content.length > FREE_DRAFT_MAX_CHARS) {
      const err = new Error(`Free polish only supports stories up to ${FREE_DRAFT_MAX_CHARS} characters`);
      (err as Error & { code?: number }).code = 403;
      throw err;
    }

    return { type: entitlementType };
  }

  if (entitlementType === ENTITLEMENT_TYPES.THEME_EXPANSION) {
    return requirePurchase(userId, storyId, PRODUCT_CODES.THEME_EXPANSION, entitlementType);
  }

  if (entitlementType === ENTITLEMENT_TYPES.MEMOIR_EXPANSION) {
    return requirePurchase(userId, storyId, PRODUCT_CODES.MEMOIR_EXPANSION, entitlementType);
  }

  const err = new Error('Unsupported entitlement type');
  (err as Error & { code?: number }).code = 400;
  throw err;
}

async function requirePurchase(
  userId: number,
  storyId: number,
  productCode: ProductCode,
  entitlementType: EntitlementType
): Promise<EntitlementAccess> {
  const purchase = await getActiveUserPurchase(userId, productCode, storyId);
  if (!purchase) {
    const err = new Error(`Entitlement not available: ${entitlementType}`);
    (err as Error & { code?: number }).code = 403;
    throw err;
  }

  return {
    type: entitlementType,
    purchaseId: purchase.id,
  };
}
