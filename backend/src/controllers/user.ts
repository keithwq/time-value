import { Response } from 'express';
import { getUserById, updateUser } from '../models/user';
import { getEntitlementSummary } from '../services/entitlement';
import { comparePassword, hashPassword } from '../utils/crypto';
import { success, error } from '../utils/response';
import { AuthRequest } from '../middleware/auth';

export async function getProfile(req: AuthRequest, res: Response): Promise<void> {
  try {
    const userId = req.user!.userId;
    const user = await getUserById(userId);

    if (!user) {
      res.status(404).json(error(404, 'User not found'));
      return;
    }

    const { password_hash: _unused, ...userWithoutPassword } = user;
    res.json(success(userWithoutPassword));
  } catch (err: any) {
    res.status(500).json(error(500, err.message));
  }
}

export async function getEntitlements(req: AuthRequest, res: Response): Promise<void> {
  try {
    const summary = await getEntitlementSummary(req.user!.userId);
    res.json(success(summary));
  } catch (err: any) {
    res.status(500).json(error(500, err.message));
  }
}

export async function updateProfile(req: AuthRequest, res: Response): Promise<void> {
  try {
    const userId = req.user!.userId;
    const { name, avatar_url, bio } = req.body;

    const user = await getUserById(userId);
    if (!user) {
      res.status(404).json(error(404, 'User not found'));
      return;
    }

    const updated = await updateUser(userId, { name, avatar_url, bio });
    const { password_hash: _1, ...userWithoutPassword } = updated;
    res.json(success(userWithoutPassword));
  } catch (err: any) {
    res.status(500).json(error(500, err.message));
  }
}

export async function changePassword(req: AuthRequest, res: Response): Promise<void> {
  try {
    const userId = req.user!.userId;
    const { old_password, new_password } = req.body;

    if (!old_password || !new_password) {
      res.status(400).json(error(400, 'Old password and new password are required'));
      return;
    }

    if (new_password.length < 6) {
      res.status(400).json(error(400, 'New password must be at least 6 characters'));
      return;
    }

    const user = await getUserById(userId);
    if (!user) {
      res.status(404).json(error(404, 'User not found'));
      return;
    }

    const isValid = await comparePassword(old_password, user.password_hash);
    if (!isValid) {
      res.status(401).json(error(401, 'Old password is incorrect'));
      return;
    }

    const newPasswordHash = await hashPassword(new_password);
    await updateUser(userId, { password_hash: newPasswordHash });

    res.json(success(null));
  } catch (err: any) {
    res.status(500).json(error(500, err.message));
  }
}
