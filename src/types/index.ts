export type UserRole = 'player' | 'developer';

export interface User {
  id: string;
  username: string;
  email: string;
  password: string;
  role: UserRole;
  avatar?: string;
  reputationScore: number;
  reputationLevel: ReputationLevel;
  createdAt: string;
  totalReports: number;
  violations: number;
}

export type ReputationLevel = 'bronze' | 'silver' | 'gold' | 'platinum' | 'diamond';

export interface ReputationLog {
  id: string;
  userId: string;
  change: number;
  reason: string;
  reportId?: string;
  createdAt: string;
}

export type GameStatus = 'draft' | 'recruiting' | 'testing' | 'closed';

export interface Game {
  id: string;
  developerId: string;
  title: string;
  description: string;
  coverImage: string;
  genre: string[];
  platform: string[];
  status: GameStatus;
  maxPlayers: number;
  currentPlayers: number;
  reportDeadlineHours: number;
  minReputationLevel: ReputationLevel;
  createdAt: string;
  updatedAt: string;
}

export type ActivationCodeStatus = 'available' | 'claimed' | 'used' | 'expired' | 'revoked';

export interface ActivationCode {
  id: string;
  gameId: string;
  code: string;
  status: ActivationCodeStatus;
  claimedBy?: string;
  claimedAt?: string;
  usedAt?: string;
  expiresAt?: string;
  reportDeadline?: string;
  createdAt: string;
}

export interface ReportDimensions {
  gameplay: number;
  graphics: number;
  sound: number;
  story: number;
  performance: number;
  overall: number;
}

export interface StructuredFeedback {
  pros: string[];
  cons: string[];
  bugs: string[];
  suggestions: string[];
}

export type ReportStatus = 'pending' | 'submitted' | 'late' | 'violation' | 'evaluated';

export interface PlayTestReport {
  id: string;
  gameId: string;
  userId: string;
  activationCodeId: string;
  dimensions: ReportDimensions;
  feedback: StructuredFeedback;
  playtime: number;
  additionalNotes: string;
  status: ReportStatus;
  qualityScore?: number;
  submittedAt?: string;
  createdAt: string;
}

export interface ApiResponse<T = null> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
  role: UserRole;
}

export interface CreateGameRequest {
  title: string;
  description: string;
  coverImage: string;
  genre: string[];
  platform: string[];
  maxPlayers: number;
  reportDeadlineHours: number;
  minReputationLevel: ReputationLevel;
}

export interface GenerateCodesRequest {
  gameId: string;
  count: number;
}

export interface SubmitReportRequest {
  activationCodeId: string;
  dimensions: ReportDimensions;
  feedback: StructuredFeedback;
  playtime: number;
  additionalNotes: string;
}

export interface ViolationRecord {
  id: string;
  userId: string;
  gameId: string;
  activationCodeId: string;
  reason: string;
  penaltyPoints: number;
  createdAt: string;
}

export interface DashboardStats {
  totalGames: number;
  totalPlayers: number;
  totalCodes: number;
  totalReports: number;
  pendingReports: number;
  violationsToday: number;
}
