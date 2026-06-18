import { db, generateId, generateActivationCode } from './database.js';
import { getReputationLevel } from '../services/reputationService.js';
import type { User, Game, ActivationCode } from '../../src/types/index.js';

export const seedDatabase = (): void => {
  if (db.users.size > 0) {
    console.log('[Seed] Database already has data, skipping seed.');
    return;
  }

  console.log('[Seed] Seeding database with initial data...');

  const developer1: User = {
    id: generateId(),
    username: '星尘工作室',
    email: 'stardust@dev.com',
    password: '123456',
    role: 'developer',
    avatar: 'https://api.dicebear.com/7.x/shapes/svg?seed=stardust',
    reputationScore: 0,
    reputationLevel: 'bronze',
    createdAt: new Date(Date.now() - 86400000 * 30).toISOString(),
    totalReports: 0,
    violations: 0,
  };

  const developer2: User = {
    id: generateId(),
    username: '夜猫游戏',
    email: 'nightcat@dev.com',
    password: '123456',
    role: 'developer',
    avatar: 'https://api.dicebear.com/7.x/shapes/svg?seed=nightcat',
    reputationScore: 0,
    reputationLevel: 'bronze',
    createdAt: new Date(Date.now() - 86400000 * 25).toISOString(),
    totalReports: 0,
    violations: 0,
  };

  const player1: User = {
    id: generateId(),
    username: '玩家小明',
    email: 'xiaoming@player.com',
    password: '123456',
    role: 'player',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=xiaoming',
    reputationScore: 180,
    reputationLevel: 'gold',
    createdAt: new Date(Date.now() - 86400000 * 60).toISOString(),
    totalReports: 12,
    violations: 0,
  };

  const player2: User = {
    id: generateId(),
    username: '老玩家阿杰',
    email: 'ajie@player.com',
    password: '123456',
    role: 'player',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=ajie',
    reputationScore: 420,
    reputationLevel: 'platinum',
    createdAt: new Date(Date.now() - 86400000 * 120).toISOString(),
    totalReports: 35,
    violations: 1,
  };

  const player3: User = {
    id: generateId(),
    username: '新手玩家',
    email: 'newbie@player.com',
    password: '123456',
    role: 'player',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=newbie',
    reputationScore: 25,
    reputationLevel: 'bronze',
    createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
    totalReports: 1,
    violations: 0,
  };

  const player4: User = {
    id: generateId(),
    username: '测评达人',
    email: 'tester@player.com',
    password: '123456',
    role: 'player',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=tester',
    reputationScore: 580,
    reputationLevel: 'diamond',
    createdAt: new Date(Date.now() - 86400000 * 200).toISOString(),
    totalReports: 68,
    violations: 0,
  };

  [developer1, developer2, player1, player2, player3, player4].forEach((u) => {
    u.reputationLevel = getReputationLevel(u.reputationScore);
    db.users.set(u.id, u);
  });

  const game1: Game = {
    id: generateId(),
    developerId: developer1.id,
    title: '星辰幻境',
    description:
      '一款开放世界科幻RPG游戏，玩家将在浩瀚宇宙中探索未知星球，揭开古老文明的秘密。游戏融合了动作战斗、解谜探索和社交系统，带来沉浸式的星际冒险体验。',
    coverImage:
      'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=800&h=500&fit=crop',
    genre: ['RPG', '开放世界', '科幻', '动作'],
    platform: ['PC', 'PlayStation', 'Xbox'],
    status: 'recruiting',
    maxPlayers: 100,
    currentPlayers: 23,
    reportDeadlineHours: 72,
    minReputationLevel: 'silver',
    createdAt: new Date(Date.now() - 86400000 * 10).toISOString(),
    updatedAt: new Date().toISOString(),
  };

  const game2: Game = {
    id: generateId(),
    developerId: developer1.id,
    title: '像素农场物语',
    description:
      '温馨治愈的像素风模拟经营游戏。继承祖父留下的农场，种植作物、饲养动物、与村民交友，在四季更迭中打造属于你的梦想田园。',
    coverImage:
      'https://images.unsplash.com/photo-1500595046743-cd271d694d30?w=800&h=500&fit=crop',
    genre: ['模拟经营', '像素', '休闲', '治愈'],
    platform: ['PC', 'Switch', 'Mobile'],
    status: 'testing',
    maxPlayers: 50,
    currentPlayers: 45,
    reportDeadlineHours: 48,
    minReputationLevel: 'bronze',
    createdAt: new Date(Date.now() - 86400000 * 20).toISOString(),
    updatedAt: new Date().toISOString(),
  };

  const game3: Game = {
    id: generateId(),
    developerId: developer2.id,
    title: '暗影编年史',
    description:
      '暗黑风格的Roguelike动作游戏，每一次冒险都是全新的体验。数百种武器装备、随机生成的地下城，挑战极限的Boss战，死亡即是重生。',
    coverImage:
      'https://images.unsplash.com/photo-1538481199705-c710c4e965fc?w=800&h=500&fit=crop',
    genre: ['Roguelike', '动作', '暗黑', '独立'],
    platform: ['PC'],
    status: 'recruiting',
    maxPlayers: 200,
    currentPlayers: 156,
    reportDeadlineHours: 96,
    minReputationLevel: 'gold',
    createdAt: new Date(Date.now() - 86400000 * 15).toISOString(),
    updatedAt: new Date().toISOString(),
  };

  const game4: Game = {
    id: generateId(),
    developerId: developer2.id,
    title: '时间迷宫',
    description:
      '一款以时间操控为核心机制的解谜冒险游戏。利用倒流、暂停、加速等时间能力破解精妙谜题，寻找迷失在时间长河中的真相。',
    coverImage:
      'https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=800&h=500&fit=crop',
    genre: ['解谜', '冒险', '独立', '剧情'],
    platform: ['PC', 'Switch'],
    status: 'closed',
    maxPlayers: 30,
    currentPlayers: 30,
    reportDeadlineHours: 120,
    minReputationLevel: 'platinum',
    createdAt: new Date(Date.now() - 86400000 * 40).toISOString(),
    updatedAt: new Date().toISOString(),
  };

  [game1, game2, game3, game4].forEach((g) => db.games.set(g.id, g));

  [game1, game2, game3].forEach((game) => {
    const codeCount = game.id === game1.id ? 50 : game.id === game2.id ? 30 : 80;
    for (let i = 0; i < codeCount; i++) {
      const code: ActivationCode = {
        id: generateId(),
        gameId: game.id,
        code: generateActivationCode(),
        status: 'available',
        createdAt: new Date(
          Date.now() - 86400000 * Math.floor(Math.random() * 10)
        ).toISOString(),
      };
      db.activationCodes.set(code.id, code);
    }
  });

  const availableCodes = Array.from(db.activationCodes.values()).filter(
    (c) => c.status === 'available'
  );

  const claimedCount = Math.min(15, availableCodes.length);
  for (let i = 0; i < claimedCount; i++) {
    const code = availableCodes[i];
    const game = db.games.get(code.gameId)!;
    const players = [player1, player2, player3, player4];
    const randomPlayer = players[Math.floor(Math.random() * players.length)];

    code.status = 'claimed';
    code.claimedBy = randomPlayer.id;
    code.claimedAt = new Date(
      Date.now() - 3600000 * (6 + Math.floor(Math.random() * 48))
    ).toISOString();
    code.reportDeadline = new Date(
      new Date(code.claimedAt).getTime() +
        game.reportDeadlineHours * 3600 * 1000
    ).toISOString();

    if (game.currentPlayers < game.maxPlayers) {
      game.currentPlayers += 1;
    }
  }

  console.log(
    `[Seed] Seeded: ${db.users.size} users, ${db.games.size} games, ${db.activationCodes.size} codes`
  );
};
