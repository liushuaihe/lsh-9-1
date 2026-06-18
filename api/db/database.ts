import type {
  User,
  Game,
  ActivationCode,
  PlayTestReport,
  ReputationLog,
  ViolationRecord,
} from '../../src/types/index.js';

export interface Database {
  users: Map<string, User>;
  games: Map<string, Game>;
  activationCodes: Map<string, ActivationCode>;
  reports: Map<string, PlayTestReport>;
  reputationLogs: Map<string, ReputationLog>;
  violations: Map<string, ViolationRecord>;
  sessions: Map<string, string>;
}

export const db: Database = {
  users: new Map(),
  games: new Map(),
  activationCodes: new Map(),
  reports: new Map(),
  reputationLogs: new Map(),
  violations: new Map(),
  sessions: new Map(),
};

export const generateId = (): string => {
  return (
    Date.now().toString(36) +
    Math.random().toString(36).substring(2, 10)
  );
};

export const generateActivationCode = (): string => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 16; i++) {
    if (i > 0 && i % 4 === 0) code += '-';
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
};
