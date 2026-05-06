import { ensureMonetizationSchema } from '../src/utils/ensureMonetizationSchema';
import * as db from '../src/utils/db';

jest.mock('../src/utils/db', () => ({
  query: jest.fn(),
}));

describe('ensureMonetizationSchema', () => {
  it('should execute schema bootstrap SQL', async () => {
    const queryMock = db.query as jest.MockedFunction<typeof db.query>;

    await ensureMonetizationSchema();

    expect(queryMock).toHaveBeenCalledTimes(1);
    expect(queryMock.mock.calls[0][0]).toContain('CREATE TABLE IF NOT EXISTS orders');
    expect(queryMock.mock.calls[0][0]).toContain('CREATE TABLE IF NOT EXISTS user_free_benefits');
    expect(queryMock.mock.calls[0][0]).toContain('CREATE TABLE IF NOT EXISTS user_purchases');
    expect(queryMock.mock.calls[0][0]).toContain('uq_orders_pending_user_product_story');
    expect(queryMock.mock.calls[0][0]).toContain('uq_user_purchases_active_user_product_story');
  });
});
