import type { Request, Response, NextFunction } from 'express';
import { db } from '../db/database.js';
import type { User } from '../../src/types/index.js';

export interface AuthRequest extends Request {
  user?: User;
  userId?: string;
}

export const authMiddleware = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): void => {
  const token = req.headers.authorization?.replace('Bearer ', '');

  if (!token) {
    res.status(401).json({
      success: false,
      error: '未提供认证令牌',
    });
    return;
  }

  const userId = db.sessions.get(token);
  if (!userId) {
    res.status(401).json({
      success: false,
      error: '认证令牌无效或已过期',
    });
    return;
  }

  const user = db.users.get(userId);
  if (!user) {
    res.status(401).json({
      success: false,
      error: '用户不存在',
    });
    return;
  }

  req.userId = userId;
  req.user = user;
  next();
};

export const requireRole = (roles: Array<'player' | 'developer'>) => {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        error: '未登录',
      });
      return;
    }

    if (!roles.includes(req.user.role)) {
      res.status(403).json({
        success: false,
        error: `需要 ${roles.join(' 或 ')} 权限`,
      });
      return;
    }

    next();
  };
};
