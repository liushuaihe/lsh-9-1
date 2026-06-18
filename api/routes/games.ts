import { Router } from 'express';
import { db, generateId, generateActivationCode } from '../db/database.js';
import { authMiddleware, requireRole } from '../middleware/auth.js';
import type { AuthRequest } from '../middleware/auth.js';
import { canClaimGame } from '../services/reputationService.js';
import type { Game, CreateGameRequest, ActivationCode } from '../../src/types/index.js';

const router = Router();

router.get('/', (req, res) => {
  const { status, genre, search, developerId } = req.query;

  let games = Array.from(db.games.values());

  if (status && typeof status === 'string') {
    games = games.filter((g) => g.status === status);
  }

  if (genre && typeof genre === 'string') {
    games = games.filter((g) => g.genre.includes(genre));
  }

  if (developerId && typeof developerId === 'string') {
    games = games.filter((g) => g.developerId === developerId);
  }

  if (search && typeof search === 'string') {
    const searchLower = search.toLowerCase();
    games = games.filter(
      (g) =>
        g.title.toLowerCase().includes(searchLower) ||
        g.description.toLowerCase().includes(searchLower)
    );
  }

  games.sort(
    (a, b) =>
      new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );

  res.json({
    success: true,
    data: games,
  });
});

router.get('/:id', (req, res) => {
  const game = db.games.get(req.params.id);

  if (!game) {
    res.status(404).json({
      success: false,
      error: '游戏不存在',
    });
    return;
  }

  const developer = db.users.get(game.developerId);
  const codes = Array.from(db.activationCodes.values()).filter(
    (c) => c.gameId === game.id
  );
  const reports = Array.from(db.reports.values()).filter(
    (r) => r.gameId === game.id && r.status !== 'pending' && r.status !== 'violation'
  );

  const avgScores = reports.length > 0
    ? {
        gameplay: reports.reduce((s, r) => s + r.dimensions.gameplay, 0) / reports.length,
        graphics: reports.reduce((s, r) => s + r.dimensions.graphics, 0) / reports.length,
        sound: reports.reduce((s, r) => s + r.dimensions.sound, 0) / reports.length,
        story: reports.reduce((s, r) => s + r.dimensions.story, 0) / reports.length,
        performance: reports.reduce((s, r) => s + r.dimensions.performance, 0) / reports.length,
        overall: reports.reduce((s, r) => s + r.dimensions.overall, 0) / reports.length,
      }
    : null;

  const codeStats = {
    total: codes.length,
    available: codes.filter((c) => c.status === 'available').length,
    claimed: codes.filter((c) => c.status === 'claimed' || c.status === 'used').length,
    revoked: codes.filter((c) => c.status === 'revoked').length,
    expired: codes.filter((c) => c.status === 'expired').length,
  };

  res.json({
    success: true,
    data: {
      ...game,
      developer: developer
        ? { id: developer.id, username: developer.username, avatar: developer.avatar }
        : null,
      codeStats,
      reportCount: reports.length,
      averageScores: avgScores,
    },
  });
});

router.post('/', authMiddleware, requireRole(['developer']), (req: AuthRequest, res) => {
  const body = req.body as CreateGameRequest;

  if (!body.title || !body.description || !body.genre || !body.platform) {
    res.status(400).json({
      success: false,
      error: '缺少必填字段',
    });
    return;
  }

  const game: Game = {
    id: generateId(),
    developerId: req.userId!,
    title: body.title,
    description: body.description,
    coverImage: body.coverImage || 'https://picsum.photos/800/500',
    genre: body.genre,
    platform: body.platform,
    status: 'draft',
    maxPlayers: body.maxPlayers || 50,
    currentPlayers: 0,
    reportDeadlineHours: body.reportDeadlineHours || 72,
    minReputationLevel: body.minReputationLevel || 'bronze',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  db.games.set(game.id, game);

  res.status(201).json({
    success: true,
    data: game,
    message: '游戏创建成功',
  });
});

router.put('/:id', authMiddleware, requireRole(['developer']), (req: AuthRequest, res) => {
  const game = db.games.get(req.params.id);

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
      error: '只能修改自己创建的游戏',
    });
    return;
  }

  const allowedFields = [
    'title',
    'description',
    'coverImage',
    'genre',
    'platform',
    'status',
    'maxPlayers',
    'reportDeadlineHours',
    'minReputationLevel',
  ];

  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      (game as any)[field] = req.body[field];
    }
  }

  game.updatedAt = new Date().toISOString();
  db.games.set(game.id, game);

  res.json({
    success: true,
    data: game,
    message: '游戏信息已更新',
  });
});

router.post('/:id/codes', authMiddleware, requireRole(['developer']), (req: AuthRequest, res) => {
  const game = db.games.get(req.params.id);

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
      error: '只能为自己创建的游戏生成激活码',
    });
    return;
  }

  const count = Math.min(req.body.count || 10, 500);

  const existingCodes = Array.from(db.activationCodes.values()).filter(
    (c) => c.gameId === game.id
  ).length;

  if (existingCodes + count > game.maxPlayers * 2) {
    res.status(400).json({
      success: false,
      error: `激活码总数不能超过最大玩家数的2倍 (${game.maxPlayers * 2})`,
    });
    return;
  }

  const newCodes: ActivationCode[] = [];
  const expiresAt = new Date(
    Date.now() + 30 * 24 * 60 * 60 * 1000
  ).toISOString();

  for (let i = 0; i < count; i++) {
    const code: ActivationCode = {
      id: generateId(),
      gameId: game.id,
      code: generateActivationCode(),
      status: 'available',
      expiresAt,
      createdAt: new Date().toISOString(),
    };
    db.activationCodes.set(code.id, code);
    newCodes.push(code);
  }

  res.status(201).json({
    success: true,
    data: newCodes,
    message: `成功生成 ${count} 个激活码`,
  });
});

router.get('/:id/codes', authMiddleware, (req: AuthRequest, res) => {
  const game = db.games.get(req.params.id);

  if (!game) {
    res.status(404).json({
      success: false,
      error: '游戏不存在',
    });
    return;
  }

  const isOwner = game.developerId === req.userId;
  if (!isOwner) {
    res.status(403).json({
      success: false,
      error: '只能查看自己创建游戏的激活码',
    });
    return;
  }

  const { status } = req.query;

  let codes = Array.from(db.activationCodes.values()).filter(
    (c) => c.gameId === game.id
  );

  if (status && typeof status === 'string') {
    codes = codes.filter((c) => c.status === status);
  }

  codes = codes.map((c) => {
    const user = c.claimedBy ? db.users.get(c.claimedBy) : null;
    return {
      ...c,
      claimedByUser: user
        ? { id: user.id, username: user.username, avatar: user.avatar }
        : null,
    };
  });

  res.json({
    success: true,
    data: codes,
  });
});

router.post('/:id/claim', authMiddleware, requireRole(['player']), (req: AuthRequest, res) => {
  const game = db.games.get(req.params.id);

  if (!game) {
    res.status(404).json({
      success: false,
      error: '游戏不存在',
    });
    return;
  }

  if (game.status !== 'recruiting' && game.status !== 'testing') {
    res.status(400).json({
      success: false,
      error: '当前游戏不处于招募或测试阶段',
    });
    return;
  }

  if (!canClaimGame(req.user!.reputationScore, game.minReputationLevel)) {
    res.status(403).json({
      success: false,
      error: `信誉等级不足，需要至少 ${game.minReputationLevel} 等级玩家才能申请`,
    });
    return;
  }

  const existingClaim = Array.from(db.activationCodes.values()).find(
    (c) =>
      c.gameId === game.id &&
      c.claimedBy === req.userId &&
      (c.status === 'claimed' || c.status === 'used')
  );

  if (existingClaim) {
    res.status(409).json({
      success: false,
      error: '你已经领取过该游戏的激活码',
    });
    return;
  }

  if (game.currentPlayers >= game.maxPlayers) {
    res.status(400).json({
      success: false,
      error: '该游戏内测名额已满',
    });
    return;
  }

  const availableCode = Array.from(db.activationCodes.values()).find(
    (c) => c.gameId === game.id && c.status === 'available'
  );

  if (!availableCode) {
    res.status(400).json({
      success: false,
      error: '暂无可用激活码，请稍后再试',
    });
    return;
  }

  const now = new Date();
  const reportDeadline = new Date(
    now.getTime() + game.reportDeadlineHours * 60 * 60 * 1000
  );

  availableCode.status = 'claimed';
  availableCode.claimedBy = req.userId;
  availableCode.claimedAt = now.toISOString();
  availableCode.reportDeadline = reportDeadline.toISOString();
  game.currentPlayers += 1;
  game.updatedAt = now.toISOString();

  const pendingReport = {
    id: generateId(),
    gameId: game.id,
    userId: req.userId!,
    activationCodeId: availableCode.id,
    dimensions: { gameplay: 0, graphics: 0, sound: 0, story: 0, performance: 0, overall: 0 },
    feedback: { pros: [], cons: [], bugs: [], suggestions: [] },
    playtime: 0,
    additionalNotes: '',
    status: 'pending' as const,
    createdAt: now.toISOString(),
  };

  db.reports.set(pendingReport.id, pendingReport);
  db.activationCodes.set(availableCode.id, availableCode);
  db.games.set(game.id, game);

  res.json({
    success: true,
    data: {
      code: availableCode,
      reportDeadline: reportDeadline.toISOString(),
      reportId: pendingReport.id,
    },
    message: '激活码领取成功，请在规定时间内提交试玩报告',
  });
});

export default router;
