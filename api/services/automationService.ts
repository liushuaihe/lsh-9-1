import { db } from '../db/database.js';
import { penalizeLateReport } from './reputationService.js';
import type { ActivationCode, PlayTestReport } from '../../src/types/index.js';

export const checkAndProcessViolations = (): {
  processed: number;
  details: Array<{ userId: string; gameId: string; codeId: string; reason: string }>;
} => {
  const now = new Date();
  const details: Array<{
    userId: string;
    gameId: string;
    codeId: string;
    reason: string;
  }> = [];

  const pendingReports = Array.from(db.reports.values()).filter(
    (r) => r.status === 'pending'
  );

  for (const report of pendingReports) {
    const code = db.activationCodes.get(report.activationCodeId);
    if (!code || !code.reportDeadline) continue;

    const deadline = new Date(code.reportDeadline);

    if (now > deadline) {
      report.status = 'violation';
      code.status = 'revoked';

      const game = db.games.get(report.gameId);
      if (game) {
        game.currentPlayers = Math.max(0, game.currentPlayers - 1);
      }

      const reason = `未在规定时间内提交游戏【${game?.title || '未知游戏'}】的试玩报告`;
      penalizeLateReport(report.userId, reason, report.gameId, report.id);

      details.push({
        userId: report.userId,
        gameId: report.gameId,
        codeId: report.activationCodeId,
        reason,
      });

      console.log(
        `[Automation] Violation detected: user=${report.userId}, game=${report.gameId}, deadline=${code.reportDeadline}`
      );
    }
  }

  const claimedCodesWithoutReport = Array.from(db.activationCodes.values()).filter(
    (code) =>
      code.status === 'claimed' &&
      code.reportDeadline &&
      now > new Date(code.reportDeadline)
  );

  for (const code of claimedCodesWithoutReport) {
    const existingReport = Array.from(db.reports.values()).find(
      (r) => r.activationCodeId === code.id
    );
    if (existingReport) continue;

    code.status = 'revoked';

    const game = db.games.get(code.gameId);
    if (game) {
      game.currentPlayers = Math.max(0, game.currentPlayers - 1);
    }

    if (code.claimedBy) {
      const reason = `未在规定时间内提交游戏【${game?.title || '未知游戏'}】的试玩报告，激活码已回收`;
      penalizeLateReport(
        code.claimedBy,
        reason,
        code.gameId,
        code.id
      );

      details.push({
        userId: code.claimedBy,
        gameId: code.gameId,
        codeId: code.id,
        reason,
      });
    }
  }

  const expiredAvailableCodes = Array.from(db.activationCodes.values()).filter(
    (code) =>
      code.status === 'available' &&
      code.expiresAt &&
      now > new Date(code.expiresAt)
  );

  for (const code of expiredAvailableCodes) {
    code.status = 'expired';
  }

  return {
    processed: details.length,
    details,
  };
};

export const startAutomationScheduler = (intervalMs: number = 60 * 1000): void => {
  console.log(
    `[Automation] Starting violation checker with interval: ${intervalMs}ms`
  );

  checkAndProcessViolations();

  setInterval(() => {
    const result = checkAndProcessViolations();
    if (result.processed > 0) {
      console.log(
        `[Automation] Processed ${result.processed} violation(s) at ${new Date().toISOString()}`
      );
    }
  }, intervalMs);
};

export const getPendingViolationWarnings = (): Array<{
  codeId: string;
  userId?: string;
  gameId: string;
  deadline: string;
  hoursRemaining: number;
}> => {
  const now = new Date();
  const warnings: Array<{
    codeId: string;
    userId?: string;
    gameId: string;
    deadline: string;
    hoursRemaining: number;
  }> = [];

  const codes = Array.from(db.activationCodes.values()).filter(
    (c) =>
      (c.status === 'claimed' || c.status === 'used') &&
      c.reportDeadline
  ) as (ActivationCode & { reportDeadline: string })[];

  for (const code of codes) {
    const deadline = new Date(code.reportDeadline);
    const diffMs = deadline.getTime() - now.getTime();
    const hoursRemaining = diffMs / (1000 * 60 * 60);

    if (hoursRemaining > 0 && hoursRemaining <= 24) {
      warnings.push({
        codeId: code.id,
        userId: code.claimedBy,
        gameId: code.gameId,
        deadline: code.reportDeadline,
        hoursRemaining: Math.round(hoursRemaining * 10) / 10,
      });
    }
  }

  return warnings.sort((a, b) => a.hoursRemaining - b.hoursRemaining);
};

export const getStats = () => {
  const totalGames = db.games.size;
  const totalPlayers = Array.from(db.users.values()).filter(
    (u) => u.role === 'player'
  ).length;
  const totalCodes = db.activationCodes.size;
  const totalReports = db.reports.size;
  const pendingReports = Array.from(db.reports.values()).filter(
    (r) => r.status === 'pending'
  ).length;

  const today = new Date().toDateString();
  const violationsToday = Array.from(db.violations.values()).filter(
    (v) => new Date(v.createdAt).toDateString() === today
  ).length;

  return {
    totalGames,
    totalPlayers,
    totalCodes,
    totalReports,
    pendingReports,
    violationsToday,
  };
};
