import { Router } from 'express';
import { db } from '../db/database.js';
import { authMiddleware } from '../middleware/auth.js';
import type { AuthRequest } from '../middleware/auth.js';
import { getUserReputationLogs, getReputationThreshold } from '../services/reputationService.js';
import { getStats, getPendingViolationWarnings } from '../services/automationService.js';

const router = Router();

router.get('/profile/:id', (req, res) => {
  const user = db.users.get(req.params.id);

  if (!user) {
    res.status(404).json({
      success: false,
      error: '用户不存在',
    });
    return;
  }

  const { password: _, ...userWithoutPassword } = user;

  const reports = Array.from(db.reports.values()).filter(
    (r) => r.userId === user.id && r.status !== 'pending' && r.status !== 'violation'
  );

  const violations = Array.from(db.violations.values()).filter(
    (v) => v.userId === user.id
  );

  const games =
    user.role === 'developer'
      ? Array.from(db.games.values()).filter((g) => g.developerId === user.id)
      : [];

  const nextThreshold = getNextLevelThreshold(user.reputationLevel);
  const progressToNext =
    nextThreshold > 0
      ? Math.min(
          100,
          ((user.reputationScore - getReputationThreshold(user.reputationLevel)) /
            (nextThreshold - getReputationThreshold(user.reputationLevel))) *
            100
        )
      : 100;

  res.json({
    success: true,
    data: {
      ...userWithoutPassword,
      reportCount: reports.length,
      violationCount: violations.length,
      gamesCount: games.length,
      progressToNext: Math.round(progressToNext),
      nextThreshold,
    },
  });
});

router.get('/me/reputation', authMiddleware, (req: AuthRequest, res) => {
  if (!req.user) {
    res.status(401).json({ success: false, error: '未登录' });
    return;
  }

  const logs = getUserReputationLogs(req.user.id);
  const violations = Array.from(db.violations.values()).filter(
    (v) => v.userId === req.user!.id
  );

  const nextThreshold = getNextLevelThreshold(req.user.reputationLevel);
  const progressToNext =
    nextThreshold > 0
      ? Math.min(
          100,
          ((req.user.reputationScore - getReputationThreshold(req.user.reputationLevel)) /
            (nextThreshold - getReputationThreshold(req.user.reputationLevel))) *
            100
        )
      : 100;

  res.json({
    success: true,
    data: {
      score: req.user.reputationScore,
      level: req.user.reputationLevel,
      totalReports: req.user.totalReports,
      violations: req.user.violations,
      progressToNext: Math.round(progressToNext),
      nextThreshold,
      logs: logs.slice(0, 50),
      violationRecords: violations,
    },
  });
});

router.get('/me/codes', authMiddleware, (req: AuthRequest, res) => {
  const codes = Array.from(db.activationCodes.values())
    .filter((c) => c.claimedBy === req.userId)
    .map((c) => {
      const game = db.games.get(c.gameId);
      const report = Array.from(db.reports.values()).find(
        (r) => r.activationCodeId === c.id
      );
      return {
        ...c,
        game: game
          ? { id: game.id, title: game.title, coverImage: game.coverImage }
          : null,
        reportStatus: report?.status,
        reportId: report?.id,
      };
    })
    .sort(
      (a, b) =>
        new Date(b.claimedAt || b.createdAt).getTime() -
        new Date(a.claimedAt || a.createdAt).getTime()
    );

  res.json({
    success: true,
    data: codes,
  });
});

router.get('/stats', (req, res) => {
  const stats = getStats();
  const warnings = getPendingViolationWarnings();

  res.json({
    success: true,
    data: {
      ...stats,
      pendingWarnings: warnings.length,
    },
  });
});

router.get('/leaderboard', (req, res) => {
  const { type = 'reputation', limit = '20' } = req.query;
  const limitNum = Math.min(parseInt(limit as string, 10) || 20, 100);

  let users = Array.from(db.users.values());

  if (type === 'reports') {
    users = users.sort((a, b) => b.totalReports - a.totalReports);
  } else {
    users = users.sort((a, b) => b.reputationScore - a.reputationScore);
  }

  const leaderboard = users.slice(0, limitNum).map((u) => {
    const { password: _, ...rest } = u;
    return rest;
  });

  res.json({
    success: true,
    data: leaderboard,
  });
});

function getNextLevelThreshold(currentLevel: string): number {
  const levels: Record<string, number> = {
    bronze: 50,
    silver: 150,
    gold: 300,
    platinum: 500,
    diamond: -1,
  };
  return levels[currentLevel] ?? -1;
}

export default router;
