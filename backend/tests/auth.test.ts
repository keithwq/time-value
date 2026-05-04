import { validatePhone, validatePassword, validateRequired } from '../src/utils/validator';
import { hashPassword, comparePassword } from '../src/utils/crypto';
import { generateToken, verifyToken, decodeToken } from '../src/utils/jwt';

describe('Auth Utils', () => {
  describe('Validator', () => {
    describe('validatePhone', () => {
      it('should return true for valid 11-digit phone number', () => {
        expect(validatePhone('13800138000')).toBe(true);
      });

      it('should return false for invalid phone number', () => {
        expect(validatePhone('123')).toBe(false);
        expect(validatePhone('abcdefghijk')).toBe(false);
        expect(validatePhone('')).toBe(false);
      });
    });

    describe('validatePassword', () => {
      it('should return true for password with 6+ characters', () => {
        expect(validatePassword('123456')).toBe(true);
        expect(validatePassword('password123')).toBe(true);
      });

      it('should return false for short password', () => {
        expect(validatePassword('12345')).toBe(false);
        expect(validatePassword('')).toBe(false);
      });
    });

    describe('validateRequired', () => {
      it('should return empty array when all fields present', () => {
        const data = { name: 'Test', age: 20 };
        expect(validateRequired(data, ['name', 'age'])).toEqual([]);
      });

      it('should return missing fields', () => {
        const data = { name: 'Test' };
        expect(validateRequired(data, ['name', 'age'])).toEqual(['age']);
      });
    });
  });

  describe('Crypto', () => {
    describe('hashPassword and comparePassword', () => {
      it('should hash and verify password correctly', async () => {
        const password = 'testpassword123';
        const hash = await hashPassword(password);

        expect(hash).not.toBe(password);
        expect(await comparePassword(password, hash)).toBe(true);
        expect(await comparePassword('wrongpassword', hash)).toBe(false);
      });
    });
  });

  describe('JWT', () => {
    const originalEnv = process.env;

    beforeEach(() => {
      process.env = { ...originalEnv, JWT_SECRET: 'test-secret' };
    });

    afterEach(() => {
      process.env = originalEnv;
    });

    describe('generateToken and verifyToken', () => {
      it('should generate and verify token', () => {
        const userId = 123;
        const token = generateToken(userId);
        const decoded = verifyToken(token);

        expect(decoded).not.toBeNull();
        expect(decoded!.userId).toBe(userId);
      });

      it('should return null for invalid token', () => {
        const decoded = verifyToken('invalid-token');
        expect(decoded).toBeNull();
      });
    });

    describe('decodeToken', () => {
      it('should decode token without verification', () => {
        const userId = 123;
        const token = generateToken(userId);
        const decoded = decodeToken(token);

        expect(decoded).not.toBeNull();
        expect(decoded.userId).toBe(userId);
      });
    });
  });
});
