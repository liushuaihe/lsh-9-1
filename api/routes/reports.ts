import { Router } from 'express';
import { db, generateId } from '../db/database.js';
import { authMiddleware, requireRole } from '../middleware/auth.js';
import type { AuthRequest } from '../middleware/auth.js';
import {
  calculateReportQualityScore,
  rewardForReport,
} from '../services/reputationService.js';
import type {
  PlayTestReport,
  SubmitReportRequest,
  ReportDimensions,
  StructuredFeedback,
} from '../../src/types/index.js';

const router = Router();

const validateDimensions = (dims: any): dims is ReportDimensions => {
  if (!dims) return false;
  const required = ['gameplay', 'graphics', 'sound', 'story', 'performance', 'overall'];
  for (const key of required) {
    if (typeof dims[key] !== 'number' || dims[key] < 1 || dims[key] > 10) {
      return false;
    }
  }
  return true;
};

const validateFeedback = (fb: any): fb is StructuredFeedback => {
  if (!fb) return false;
  const keys: Array<keyof StructuredFeedback> = ['pros', 'cons', 'bugs', 'suggestions'];
  for (const key of keys) {
    if (!Array.isArray(fb[key]) || !fb[key].every((s: any) => typeof s === 'string')) {
      return false;
    }
  }
  return true;
};

router.get('/', authMiddleware, (req: AuthRequest, res) => {
  const { gameId, userId, status } = req.query;

  let reports = Array.from(db.reports.values());

  if (gameId && typeof gameId === 'string') {
    reports = reports.filter((r) => r.gameId === gameId);
  }

  if (userId && typeof userId === 'string') {
    reports = reports.filter((r) => r.userId === userId);
  }

  if (status && typeof status === 'string') {
    reports = reports.filter((r) => r.status === status);
  }

  reports = reports
    .map((r) => {
      const user = db.users.get(r.userId);
      const game = db.games.get(r.gameId);
      return {
        ...r,
        user: user
          ? { id: user.id, username: user.username, avatar: user.avatar }
          : null,
        game: game
          ? { id: game.id, title: game.title, coverImage: game.coverImage }
          : null,
      };
    })
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

  res.json({
    success: true,
    data: reports,
  });
});

router.get('/mine', authMiddleware, (req: AuthRequest, res) => {
  const reports = Array.from(db.reports.values())
    .filter((r) => r.userId === req.userId)
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )
    .map((r) => {
      const game = db.games.get(r.gameId);
      const code = db.activationCodes.get(r.activationCodeId);
      return {
        ...r,
        game: game
          ? { id: game.id, title: game.title, coverImage: game.coverImage }
          : null,
        reportDeadline: code?.reportDeadline,
      };
    });

  res.json({
    success: true,
    data: reports,
  });
});

router.get('/:id', authMiddleware, (req: AuthRequest, res) => {
  const report = db.reports.get(req.params.id);

  if (!report) {
    res.status(404).json({
      success: false,
      error: '报告不存在',
    });
    return;
  }

  const game = db.games.get(report.gameId);
  const user = db.users.get(report.userId);
  const code = db.activationCodes.get(report.activationCodeId);

  const isOwner = report.userId === req.userId;
  const isDeveloper = game?.developerId === req.userId;

  if (!isOwner && !isDeveloper && report.status === 'pending') {
    res.status(403).json({
      success: false,
      error: '无权查看该报告',
    });
    return;
  }

  res.json({
    success: true,
    data: {
      ...report,
      game: game
        ? { id: game.id, title: game.title, coverImage: game.coverImage }
        : null,
      user: user
        ? {
            id: user.id,
            username: user.username,
            avatar: user.avatar,
            reputationLevel: user.reputationLevel,
          }
        : null,
      activationCode: code?.code,
    },
  });
});

router.post('/', authMiddleware, requireRole(['player']), (req: AuthRequest, res) => {
  const body = req.body as SubmitReportRequest;

  if (!body.activationCodeId) {
    res.status(400).json({
      success: false,
      error: '缺少激活码ID',
    });
    return;
  }

  const code = db.activationCodes.get(body.activationCodeId);

  if (!code) {
    res.status(404).json({
      success: false,
      error: '激活码不存在',
    });
    return;
  }

  if (code.claimedBy !== req.userId) {
    res.status(403).json({
      success: false,
      error: '该激活码不属于你',
    });
    return;
  }

  if (code.status === 'revoked') {
    res.status(400).json({
      success: false,
      error: '该激活码已被回收，无法提交报告',
    });
    return;
  }

  let report = Array.from(db.reports.values()).find(
    (r) => r.activationCodeId === code.id && r.userId === req.userId
  );

  if (!report) {
    res.status(404).json({
      success: false,
      error: '未找到对应的报告记录',
    });
    return;
  }

  if (report.status === 'submitted' || report.status === 'evaluated') {
    res.status(400).json({
      success: false,
      error: '报告已提交，不能重复提交',
    });
    return;
  }

  if (!validateDimensions(body.dimensions)) {
    res.status(400).json({
      success: false,
      error: '评分数据无效，每个维度需1-10分',
    });
    return;
  }

  if (!validateFeedback(body.feedback)) {
    res.status(400).json({
      success: false,
      error: '反馈数据格式无效',
    });
    return;
  }

  if (typeof body.playtime !== 'number' || body.playtime < 0) {
    res.status(400).json({
      success: false,
      error: '游戏时长无效',
    });
    return;
  }

  const qualityScore = calculateReportQualityScore(
    body.dimensions,
    body.feedback,
    body.playtime,
    body.additionalNotes || ''
  );

  const isLate =
    code.reportDeadline && new Date() > new Date(code.reportDeadline);

  report.dimensions = body.dimensions;
  report.feedback = body.feedback;
  report.playtime = body.playtime;
  report.additionalNotes = body.additionalNotes || '';
  report.status = isLate ? 'late' : 'submitted';
  report.qualityScore = qualityScore;
  report.submittedAt = new Date().toISOString();

  code.status = 'used';
  code.usedAt = new Date().toISOString();

  rewardForReport(report);

  db.reports.set(report.id, report);
  db.activationCodes.set(code.id, code);

  res.json({
    success: true,
    data: {
      report,
      qualityScore,
      isLate,
    },
    message: isLate
      ? `报告已提交（超时），质量评分: ${qualityScore}`
      : `报告提交成功！质量评分: ${qualityScore}`,
  });
});

router.get('/game/:gameId', authMiddleware, (req: AuthRequest, res) => {
  const game = db.games.get(req.params.gameId);

  if (!game) {
    res.status(404).json({
      success: false,
      error: '游戏不存在',
    });
    return;
  }

  if (game.developerId !== req.userId) {
    res.status(403).json({
      success: false,
      error: '只能查看自己游戏的报告',
    });
    return;
  }

  const reports = Array.from(db.reports.values())
    .filter((r) => r.gameId === game.id && r.status !== 'pending')
    .sort(
      (a, b) =>
        new Date(b.submittedAt || b.createdAt).getTime() -
        new Date(a.submittedAt || a.createdAt).getTime()
    )
    .map((r) => {
      const user = db.users.get(r.userId);
      return {
        ...r,
        user: user
          ? {
              id: user.id,
              username: user.username,
              avatar: user.avatar,
              reputationLevel: user.reputationLevel,
            }
          : null,
      };
    });

  const stats = {
    total: reports.length,
    avgQuality:
      reports.length > 0
        ? reports.reduce((s, r) => s + (r.qualityScore || 0), 0) / reports.length
        : 0,
    avgDimensions:
      reports.length > 0
        ? {
            gameplay:
              reports.reduce((s, r) => s + r.dimensions.gameplay, 0) /
              reports.length,
            graphics:
              reports.reduce((s, r) => s + r.dimensions.graphics, 0) /
              reports.length,
            sound:
              reports.reduce((s, r) => s + r.dimensions.sound, 0) /
              reports.length,
            story:
              reports.reduce((s, r) => s + r.dimensions.story, 0) /
              reports.length,
            performance:
              reports.reduce((s, r) => s + r.dimensions.performance, 0) /
              reports.length,
            overall:
              reports.reduce((s, r) => s + r.dimensions.overall, 0) /
              reports.length,
          }
        : null,
  };

  res.json({
    success: true,
    data: {
      reports,
      stats,
    },
  });
});

export default router;
