export const FREE_DRAFT_MAX_CHARS = 1500;
export const FREE_POLISH_BENEFIT_CODE = 'free_polish';

export const ORDER_STATUS = {
  PENDING: 'pending',
  PAID: 'paid',
  FULFILLED: 'fulfilled',
  CANCELLED: 'cancelled',
  REFUNDED: 'refunded',
} as const;

export const PURCHASE_STATUS = {
  ACTIVE: 'active',
  CONSUMED: 'consumed',
} as const;

export const PRODUCT_CODES = {
  THEME_EXPANSION: 'theme_expansion',
  MEMOIR_EXPANSION: 'memoir_expansion',
} as const;

export const ENTITLEMENT_TYPES = {
  FREE_GENERATION: 'free_generation',
  FREE_POLISH: 'free_polish',
  THEME_EXPANSION: 'theme_expansion',
  MEMOIR_EXPANSION: 'memoir_expansion',
} as const;

export type OrderStatus = typeof ORDER_STATUS[keyof typeof ORDER_STATUS];
export type PurchaseStatus = typeof PURCHASE_STATUS[keyof typeof PURCHASE_STATUS];
export type ProductCode = typeof PRODUCT_CODES[keyof typeof PRODUCT_CODES];
export type EntitlementType = typeof ENTITLEMENT_TYPES[keyof typeof ENTITLEMENT_TYPES];

export interface ProductDefinition {
  code: ProductCode;
  title: string;
  description: string;
  amountCents: number;
}

export const PRODUCT_CATALOG: ProductDefinition[] = [
  {
    code: PRODUCT_CODES.THEME_EXPANSION,
    title: '主题深写',
    description: '围绕单一主题做深入扩展',
    amountCents: 9900,
  },
  {
    code: PRODUCT_CODES.MEMOIR_EXPANSION,
    title: '人生回顾',
    description: '面向完整人生叙事的长篇升级',
    amountCents: 19900,
  },
];

export function isProductCode(value: string): value is ProductCode {
  return PRODUCT_CATALOG.some(product => product.code === value);
}

export function isEntitlementType(value: string): value is EntitlementType {
  return Object.values(ENTITLEMENT_TYPES).includes(value as EntitlementType);
}

export function getProductDefinition(code: ProductCode): ProductDefinition {
  const product = PRODUCT_CATALOG.find(item => item.code === code);
  if (!product) {
    throw new Error(`Unknown product code: ${code}`);
  }

  return product;
}
