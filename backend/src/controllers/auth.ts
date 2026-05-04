import { Request, Response } from 'express';
import { register, login } from '../services/auth';
import { success, error } from '../utils/response';

export async function registerController(req: Request, res: Response): Promise<void> {
  try {
    const { phone, password, name } = req.body;
    const result = await register(phone, password, name);
    res.json(success(result));
  } catch (err: any) {
    const code = err.code || 500;
    res.status(code).json(error(code, err.message));
  }
}

export async function loginController(req: Request, res: Response): Promise<void> {
  try {
    const { phone, password } = req.body;
    const result = await login(phone, password);
    res.json(success(result));
  } catch (err: any) {
    const code = err.code || 500;
    res.status(code).json(error(code, err.message));
  }
}
