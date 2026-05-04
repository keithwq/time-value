import { createUser, getUserByPhone, User } from '../models/user';
import { hashPassword, comparePassword } from '../utils/crypto';
import { generateToken } from '../utils/jwt';
import { validatePhone, validatePassword, validateRequired } from '../utils/validator';

export interface RegisterResult {
  userId: number;
  token: string;
  user: Omit<User, 'password_hash'>;
}

export interface LoginResult {
  userId: number;
  token: string;
  user: Omit<User, 'password_hash'>;
}

export async function register(
  phone: string,
  password: string,
  name: string
): Promise<RegisterResult> {
  const missing = validateRequired({ phone, password, name }, ['phone', 'password', 'name']);
  if (missing.length > 0) {
    const err = new Error(`Missing required fields: ${missing.join(', ')}`);
    (err as any).code = 400;
    throw err;
  }

  if (!validatePhone(phone)) {
    const err = new Error('Invalid phone number format');
    (err as any).code = 400;
    throw err;
  }

  if (!validatePassword(password)) {
    const err = new Error('Password must be at least 6 characters');
    (err as any).code = 400;
    throw err;
  }

  const existingUser = await getUserByPhone(phone);
  if (existingUser) {
    const err = new Error('Phone number already registered');
    (err as any).code = 409;
    throw err;
  }

  const passwordHash = await hashPassword(password);
  const user = await createUser(phone, passwordHash, name);
  const token = generateToken(user.id);
  const { password_hash: _, ...userWithoutPassword } = user;

  return {
    userId: user.id,
    token,
    user: userWithoutPassword,
  };
}

export async function login(phone: string, password: string): Promise<LoginResult> {
  const missing = validateRequired({ phone, password }, ['phone', 'password']);
  if (missing.length > 0) {
    const err = new Error(`Missing required fields: ${missing.join(', ')}`);
    (err as any).code = 400;
    throw err;
  }

  const user = await getUserByPhone(phone);
  if (!user) {
    const err = new Error('User not found');
    (err as any).code = 404;
    throw err;
  }

  // ✨ 新增：开发环境快速登陆（跳过密码验证）
  const isDev = process.env.NODE_ENV === 'development';
  const isQuickLogin = isDev && phone === '13800138000' && password === '123456';

  if (!isQuickLogin) {
    const isValid = await comparePassword(password, user.password_hash);
    if (!isValid) {
      const err = new Error('Invalid password');
      (err as any).code = 401;
      throw err;
    }
  }

  const token = generateToken(user.id);
  const { password_hash: _, ...userWithoutPassword } = user;

  return {
    userId: user.id,
    token,
    user: userWithoutPassword,
  };
}
