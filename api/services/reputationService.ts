import type {
  ReputationLevel,
  ReputationLog,
  PlayTestReport,
  StructuredFeedback,
  ReportDimensions,
} from '../../src/types/index.js';
import { db, generateId } from '../db/database.js';

export const getReputationLevel = (score: number): ReputationLevel => {
  if (score >= 500) return 'diamond';
  if (score >= 300) return 'platinum';
  if (score >= 150) return 'gold';
  if (score >= 50) return 'silver';
  return 'bronze';
};

export const getReputationThreshold = (level: ReputationLevel): number => {
  switch (level) {
    case 'diamond': return 500;
    case 'platinum': return 300;
    case 'gold': return 150;
    case 'silver': return 50;
    default: return 0;
  }
};

export const calculateReportQualityScore = (
  dimensions: ReportDimensions,
  feedback: StructuredFeedback,
  playtime: number,
  additionalNotes: string
): number => {
  let score = 0;

  const dimValues = Object.values(dimensions);
  const validDims = dimValues.filter((v) => v >= 1 && v <= 10).length;
  score += validDims * 3;

  const feedbackCounts =
    feedback.pros.length +
    feedback.cons.length +
    feedback.bugs.length +
    feedback.suggestions.length;
  score += Math.min(feedbackCounts * 5, 40);

  const categoryCoverage = [
    feedback.pros.length > 0 ? 1 : 0,
    feedback.cons.length > 0 ? 1 : 0,
    feedback.bugs.length > 0 ? 1 : 0,
    feedback.suggestions.length > 0 ? 1 : 0,
  ].reduce((a, b) => a + b, 0);
  score += categoryCoverage * 5;

  if (playtime >= 60) score += 10;
  else if (playtime >= 30) score += 7;
  else if (playtime >= 10) score += 4;
  else if (playtime >= 1) score += 1;

  const notesLength = additionalNotes.trim().length;
  if (notesLength >= 500) score += 15;
  else if (notesLength >= 200) score += 10;
  else if (notesLength >= 50) score += 5;

  return Math.min(score, 100);
};

export const addReputationLog = (
  userId: string,
  change: number,
  reason: string,
  reportId?: string
): ReputationLog => {
  const log: ReputationLog = {
    id: generateId(),
    userId,
    change,
    reason,
    reportId,
    createdAt: new Date().toISOString(),
  };
  db.reputationLogs.set(log.id, log);
  return log;
};

export const updateUserReputation = (
  userId: string,
  change: number,
  reason: string,
  reportId?: string
): void => {
  const user = db.users.get(userId);
  if (!user) return;

  const oldScore = user.reputationScore;
  user.reputationScore = Math.max(0, user.reputationScore + change);
  user.reputationLevel = getReputationLevel(user.reputationScore);

  if (change < 0) {
    user.violations += 1;
  }

  addReputationLog(userId, change, reason, reportId);

  console.log(
    `[Reputation] User ${user.username}: ${oldScore} -> ${user.reputationScore} (${change >= 0 ? '+' : ''}${change}) - ${reason}`
  );
};

export const rewardForReport = (report: PlayTestReport): void => {
  if (!report.qualityScore) return;

  let baseReward = 10;
  const qualityBonus = Math.floor(report.qualityScore / 10);
  const totalReward = baseReward + qualityBonus;

  const user = db.users.get(report.userId);
  if (user) {
    user.totalReports += 1;
  }

  updateUserReputation(
    report.userId,
    totalReward,
    `提交优质试玩报告 (质量分: ${report.qualityScore})`,
    report.id
  );
};

export const penalizeLateReport = (
  userId: string,
  reason: string,
  gameId: string,
  activationCodeId: string
): void => {
  const penalty = -30;

  const violation = {
    id: generateId(),
    userId,
    gameId,
    activationCodeId,
    reason,
    penaltyPoints: Math.abs(penalty),
    createdAt: new Date().toISOString(),
  };
  db.violations.set(violation.id, violation);

  updateUserReputation(userId, penalty, reason);
};

export const canClaimGame = (
  userReputation: number,
  minRequiredLevel: ReputationLevel
): boolean => {
  const threshold = getReputationThreshold(minRequiredLevel);
  return userReputation >= threshold;
};

export const getUserReputationLogs = (
  userId: string
): ReputationLog[] => {
  return Array.from(db.reputationLogs.values())
    .filter((log) => log.userId === userId)
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
};
