import { Router } from 'express';
import { db, generateId } from '../db/database.js';
import { authMiddleware } from '../middleware/auth.js';
import type { AuthRequest } from '../middleware/auth.js';
import { getReputationLevel } from '../services/reputationService.js';

const router = Router();

router.post('/register', (req, res) => {
  const { username, email, password, role } = req.body;

  if (!username || !email || !password || !role) {
    res.status(400).json({
      success: false,
      error: '缺少必填字段',
    });
    return;
  }

  if (role !== 'player' && role !== 'developer') {
    res.status(400).json({
      success: false,
      error: '角色类型无效',
    });
    return;
  }

  const existingEmail = Array.from(db.users.values()).find(
    (u) => u.email === email
  );
  if (existingEmail) {
    res.status(409).json({
      success: false,
      error: '该邮箱已被注册',
    });
    return;
  }

  const existingUsername = Array.from(db.users.values()).find(
    (u) => u.username === username
  );
  if (existingUsername) {
    res.status(409).json({
      success: false,
      error: '该用户名已被使用',
    });
    return;
  }

  const user = {
    id: generateId(),
    username,
    email,
    password,
    role,
    avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${username}`,
    reputationScore: role === 'player' ? 50 : 0,
    reputationLevel: role === 'player' ? 'silver' : 'bronze',
    createdAt: new Date().toISOString(),
    totalReports: 0,
    violations: 0,
  };

  user.reputationLevel = getReputationLevel(user.reputationScore);
  db.users.set(user.id, user);

  const token = generateId();
  db.sessions.set(token, user.id);

  const { password: _, ...userWithoutPassword } = user;

  res.status(201).json({
    success: true,
    data: {
      user: userWithoutPassword,
      token,
    },
    message: '注册成功',
  });
});

router.post('/login', (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    res.status(400).json({
      success: false,
      error: '邮箱和密码不能为空',
    });
    return;
  }

  const user = Array.from(db.users.values()).find(
    (u) => u.email === email && u.password === password
  );

  if (!user) {
    res.status(401).json({
      success: false,
      error: '邮箱或密码错误',
    });
    return;
  }

  const token = generateId();
  db.sessions.set(token, user.id);

  const { password: _, ...userWithoutPassword } = user;

  res.json({
    success: true,
    data: {
      user: userWithoutPassword,
      token,
    },
    message: '登录成功',
  });
});

router.post('/logout', authMiddleware, (req: AuthRequest, res) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (token) {
    db.sessions.delete(token);
  }

  res.json({
    success: true,
    message: '已退出登录',
  });
});

router.get('/me', authMiddleware, (req: AuthRequest, res) => {
  if (!req.user) {
    res.status(401).json({
      success: false,
      error: '未登录',
    });
    return;
  }

  const { password: _, ...userWithoutPassword } = req.user;

  res.json({
    success: true,
    data: userWithoutPassword,
  });
});

export default router;
