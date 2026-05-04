import { success, error } from '../src/utils/response';

describe('Supplement Utils', () => {
  describe('Response', () => {
    describe('success', () => {
      it('should return success response with data', () => {
        const data = { id: 1, name: 'Test' };
        const result = success(data);

        expect(result).toEqual({
          code: 0,
          message: 'success',
          data,
        });
      });

      it('should return success response with custom message', () => {
        const data = { id: 1 };
        const result = success(data, 'Created successfully');

        expect(result).toEqual({
          code: 0,
          message: 'Created successfully',
          data,
        });
      });
    });

    describe('error', () => {
      it('should return error response', () => {
        const result = error(400, 'Bad Request');

        expect(result).toEqual({
          code: 400,
          message: 'Bad Request',
        });
      });

      it('should return error response with errors array', () => {
        const errors = [{ field: 'name', message: 'Required' }];
        const result = error(400, 'Validation Error', errors);

        expect(result).toEqual({
          code: 400,
          message: 'Validation Error',
          errors,
        });
      });
    });
  });
});
