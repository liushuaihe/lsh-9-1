import type { ReputationLevel, GameStatus, ActivationCodeStatus, ReportStatus } from '../types';

export const reputationConfig: Record<ReputationLevel, { label: string; color: string; bg: string; border: string; minScore: number }> = {
  bronze: {
    label: '青铜',
    color: 'text-amber-700',
    bg: 'bg-amber-50',
    border: 'border-amber-200',
    minScore: 0,
  },
  silver: {
    label: '白银',
    color: 'text-slate-600',
    bg: 'bg-slate-100',
    border: 'border-slate-300',
    minScore: 50,
  },
  gold: {
    label: '黄金',
    color: 'text-yellow-700',
    bg: 'bg-yellow-50',
    border: 'border-yellow-300',
    minScore: 150,
  },
  platinum: {
    label: '铂金',
    color: 'text-cyan-700',
    bg: 'bg-cyan-50',
    border: 'border-cyan-300',
    minScore: 300,
  },
  diamond: {
    label: '钻石',
    color: 'text-blue-700',
    bg: 'bg-gradient-to-r from-blue-50 to-purple-50',
    border: 'border-blue-300',
    minScore: 500,
  },
};

export function getReputationThreshold(level: ReputationLevel): number {
  return reputationConfig[level]?.minScore ?? 0;
}

export const gameStatusConfig: Record<GameStatus, { label: string; color: string; bg: string }> = {
  draft: {
    label: '草稿',
    color: 'text-gray-600',
    bg: 'bg-gray-100',
  },
  recruiting: {
    label: '招募中',
    color: 'text-green-700',
    bg: 'bg-green-100',
  },
  testing: {
    label: '测试中',
    color: 'text-blue-700',
    bg: 'bg-blue-100',
  },
  closed: {
    label: '已结束',
    color: 'text-gray-500',
    bg: 'bg-gray-100',
  },
};

export const codeStatusConfig: Record<ActivationCodeStatus, { label: string; color: string; bg: string }> = {
  available: {
    label: '未领取',
    color: 'text-green-700',
    bg: 'bg-green-100',
  },
  claimed: {
    label: '已领取',
    color: 'text-blue-700',
    bg: 'bg-blue-100',
  },
  used: {
    label: '已使用',
    color: 'text-purple-700',
    bg: 'bg-purple-100',
  },
  expired: {
    label: '已过期',
    color: 'text-gray-500',
    bg: 'bg-gray-100',
  },
  revoked: {
    label: '已回收',
    color: 'text-red-700',
    bg: 'bg-red-100',
  },
};

export const reportStatusConfig: Record<ReportStatus, { label: string; color: string; bg: string }> = {
  pending: {
    label: '待提交',
    color: 'text-yellow-700',
    bg: 'bg-yellow-100',
  },
  submitted: {
    label: '已提交',
    color: 'text-green-700',
    bg: 'bg-green-100',
  },
  late: {
    label: '超时提交',
    color: 'text-orange-700',
    bg: 'bg-orange-100',
  },
  violation: {
    label: '已违约',
    color: 'text-red-700',
    bg: 'bg-red-100',
  },
  evaluated: {
    label: '已评定',
    color: 'text-blue-700',
    bg: 'bg-blue-100',
  },
};

export const dimensionLabels: Record<string, string> = {
  gameplay: '游戏玩法',
  graphics: '画面表现',
  sound: '音效音乐',
  story: '剧情设定',
  performance: '性能优化',
  overall: '整体评分',
};

export function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatRelativeTime(dateStr: string): string {
  const now = new Date();
  const date = new Date(dateStr);
  const diff = now.getTime() - date.getTime();
  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (seconds < 60) return '刚刚';
  if (minutes < 60) return `${minutes}分钟前`;
  if (hours < 24) return `${hours}小时前`;
  if (days < 7) return `${days}天前`;
  return formatDate(dateStr);
}

export function getTimeRemaining(deadlineStr: string): { expired: boolean; text: string; hours: number } {
  const now = new Date();
  const deadline = new Date(deadlineStr);
  const diff = deadline.getTime() - now.getTime();

  if (diff <= 0) {
    return { expired: true, text: '已截止', hours: 0 };
  }

  const totalHours = diff / (1000 * 60 * 60);
  const hours = Math.floor(totalHours);
  const minutes = Math.floor((totalHours - hours) * 60);

  if (hours >= 24) {
    const days = Math.floor(hours / 24);
    const remainHours = hours % 24;
    return {
      expired: false,
      text: `${days}天${remainHours}小时${minutes}分`,
      hours: totalHours,
    };
  }

  return {
    expired: false,
    text: `${hours}小时${minutes}分`,
    hours: totalHours,
  };
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes}分钟`;
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return mins > 0 ? `${hours}小时${mins}分钟` : `${hours}小时`;
}

export function cn(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(' ');
}
