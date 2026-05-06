import {
  ENTITLEMENT_TYPES,
  FREE_DRAFT_MAX_CHARS,
  PRODUCT_CATALOG,
  PRODUCT_CODES,
  getProductDefinition,
  isEntitlementType,
  isProductCode,
} from '../src/config/monetization';

describe('Monetization config', () => {
  it('should expose the phase-one product catalog', () => {
    expect(PRODUCT_CATALOG).toHaveLength(2);
    expect(PRODUCT_CATALOG.map(product => product.code)).toEqual([
      PRODUCT_CODES.THEME_EXPANSION,
      PRODUCT_CODES.MEMOIR_EXPANSION,
    ]);
  });

  it('should validate supported product codes', () => {
    expect(isProductCode(PRODUCT_CODES.THEME_EXPANSION)).toBe(true);
    expect(isProductCode(PRODUCT_CODES.MEMOIR_EXPANSION)).toBe(true);
    expect(isProductCode('polish_service')).toBe(false);
  });

  it('should validate supported entitlement types', () => {
    expect(isEntitlementType(ENTITLEMENT_TYPES.FREE_POLISH)).toBe(true);
    expect(isEntitlementType(ENTITLEMENT_TYPES.THEME_EXPANSION)).toBe(true);
    expect(isEntitlementType('download_service')).toBe(false);
  });

  it('should return product metadata by code', () => {
    const themeProduct = getProductDefinition(PRODUCT_CODES.THEME_EXPANSION);

    expect(themeProduct.title).toBe('主题深写');
    expect(themeProduct.amountCents).toBeGreaterThan(0);
    expect(FREE_DRAFT_MAX_CHARS).toBe(1500);
  });
});
