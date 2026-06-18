import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, Users, Clock, Award, Play, AlertTriangle,
  CheckCircle, Copy, Ticket, BarChart3, MessageSquare, Star
} from 'lucide-react';
import { gameApi, reportApi } from '../lib/api';
import { useAuthStore } from '../stores/authStore';
import type { Game, ActivationCode, PlayTestReport } from '../types';
import {
  gameStatusConfig, reputationConfig, codeStatusConfig,
  reportStatusConfig, dimensionLabels,
  formatDate, getTimeRemaining, cn
} from '../lib/constants';

interface GameDetail extends Game {
  developer: { id: string; username: string; avatar: string } | null;
  codeStats: { total: number; available: number; claimed: number; revoked: number; expired: number };
  reportCount: number;
  averageScores: Record<string, number> | null;
}

export default function GameDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuthStore();
  const [game, setGame] = useState<GameDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [claiming, setClaiming] = useState(false);
  const [myCode, setMyCode] = useState<(ActivationCode & { reportDeadline: string }) | null>(null);
  const [myReport, setMyReport] = useState<PlayTestReport | null>(null);
  const [recentReports, setRecentReports] = useState<any[]>([]);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (id) loadGame();
  }, [id]);

  useEffect(() => {
    if (game && isAuthenticated && user?.role === 'player') {
      checkMyCode();
    }
  }, [game, isAuthenticated, user]);

  const loadGame = async () => {
    const res = await gameApi.get(id!);
    if (res.success) {
      setGame(res.data as GameDetail);
    }
    const reportsRes = await reportApi.list({ gameId: id!, status: 'submitted' });
    if (reportsRes.success && Array.isArray(reportsRes.data)) {
      setRecentReports((reportsRes.data as any[]).slice(0, 5));
    }
    setLoading(false);
  };

  const checkMyCode = async () => {
    try {
      const codesRes = await gameApi.getCodes(id!);
      if (codesRes.success && Array.isArray(codesRes.data)) {
        const claimed = (codesRes.data as any[]).find(
          (c: any) => c.claimedBy === user?.id
        );
        if (claimed && claimed.reportDeadline) {
          setMyCode(claimed as any);
          const reportsRes = await reportApi.mine();
          if (reportsRes.success && Array.isArray(reportsRes.data)) {
            const report = (reportsRes.data as PlayTestReport[]).find(
              (r) => r.activationCodeId === claimed.id
            );
            if (report) setMyReport(report);
          }
        }
      }
    } catch (_) {}
  };

  const handleClaim = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    setError('');
    setClaiming(true);
    const res = await gameApi.claim(id!);
    if (res.success) {
      const data = res.data as any;
      setMyCode({ ...data.code, reportDeadline: data.reportDeadline });
    } else {
      setError(res.error || '领取失败');
    }
    setClaiming(false);
  };

  const copyCode = () => {
    if (myCode) {
      navigator.clipboard.writeText(myCode.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="mx-auto max-w-5xl px-4 animate-pulse space-y-8">
          <div className="h-10 w-32 rounded bg-gray-200" />
          <div className="aspect-[21/9] rounded-2xl bg-gray-200" />
          <div className="grid gap-8 lg:grid-cols-3">
            <div className="lg:col-span-2 space-y-4">
              <div className="h-8 w-1/2 rounded bg-gray-200" />
              <div className="h-20 w-full rounded bg-gray-200" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!game) {
    return (
      <div className="min-h-screen bg-gray-50 py-20 text-center">
        <p className="text-gray-500">游戏不存在</p>
        <Link to="/games" className="mt-4 inline-block text-indigo-600 hover:underline">
          返回游戏列表
        </Link>
      </div>
    );
  }

  const status = gameStatusConfig[game.status];
  const canClaim = isAuthenticated && user?.role === 'player' &&
    (game.status === 'recruiting' || game.status === 'testing') &&
    !myCode;
  const progress = game.maxPlayers > 0 ? (game.currentPlayers / game.maxPlayers) * 100 : 0;
  const deadlineInfo = myCode?.reportDeadline ? getTimeRemaining(myCode.reportDeadline) : null;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="border-b border-gray-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <Link
            to="/games"
            className="inline-flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-indigo-600"
          >
            <ArrowLeft className="h-4 w-4" />
            返回游戏列表
          </Link>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
              <div className="relative aspect-[21/9] overflow-hidden bg-gray-100">
                <img
                  src={game.coverImage}
                  alt={game.title}
                  className="h-full w-full object-cover"
                />
                <div className="absolute left-4 top-4 flex gap-2">
                  <span className={cn('rounded-full px-3 py-1 text-sm font-medium', status.bg, status.color)}>
                    {status.label}
                  </span>
                </div>
              </div>

              <div className="p-6">
                <div className="mb-4 flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <h1 className="text-3xl font-bold text-gray-900">{game.title}</h1>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {game.genre.map((g) => (
                        <span
                          key={g}
                          className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700"
                        >
                          {g}
                        </span>
                      ))}
                    </div>
                  </div>
                  {game.developer && (
                    <Link
                      to={`/profile/${game.developer.id}`}
                      className="flex items-center gap-2 rounded-xl border border-gray-200 px-3 py-2 hover:bg-gray-50"
                    >
                      <img
                        src={game.developer.avatar}
                        alt={game.developer.username}
                        className="h-8 w-8 rounded-full"
                      />
                      <div>
                        <div className="text-xs text-gray-500">开发者</div>
                        <div className="text-sm font-medium text-gray-900">{game.developer.username}</div>
                      </div>
                    </Link>
                  )}
                </div>

                <div className="prose prose-gray max-w-none">
                  <p className="whitespace-pre-wrap text-gray-700 leading-relaxed">{game.description}</p>
                </div>

                <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
                  <InfoItem icon={<Users className="h-5 w-5" />} label="支持平台" value={game.platform.join(' / ')} />
                  <InfoItem
                    icon={<Clock className="h-5 w-5" />}
                    label="报告期限"
                    value={`${game.reportDeadlineHours}小时`}
                  />
                  <InfoItem
                    icon={<Award className="h-5 w-5" />}
                    label="信誉门槛"
                    value={reputationConfig[game.minReputationLevel].label + '+'}
                  />
                  <InfoItem
                    icon={<Play className="h-5 w-5" />}
                    label="报告数量"
                    value={String(game.reportCount)}
                  />
                </div>
              </div>
            </div>

            {game.averageScores && (
              <div className="rounded-2xl border border-gray-200 bg-white p-6">
                <h2 className="mb-6 flex items-center gap-2 text-xl font-bold text-gray-900">
                  <BarChart3 className="h-6 w-6 text-indigo-600" />
                  综合评分
                </h2>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {Object.entries(game.averageScores).map(([key, value]) => (
                    <div key={key} className="rounded-xl bg-gray-50 p-4">
                      <div className="mb-2 flex items-center justify-between">
                        <span className="text-sm font-medium text-gray-600">{dimensionLabels[key] || key}</span>
                        <span className="text-lg font-bold text-indigo-600">{value.toFixed(1)}</span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-gray-200">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-purple-500"
                          style={{ width: `${value * 10}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {recentReports.length > 0 && (
              <div className="rounded-2xl border border-gray-200 bg-white p-6">
                <h2 className="mb-6 flex items-center gap-2 text-xl font-bold text-gray-900">
                  <MessageSquare className="h-6 w-6 text-indigo-600" />
                  最新试玩报告
                </h2>
                <div className="space-y-4">
                  {recentReports.map((r) => (
                    <Link
                      key={r.id}
                      to={`/reports/${r.id}`}
                      className="block rounded-xl border border-gray-100 p-4 transition-all hover:border-indigo-200 hover:bg-indigo-50/30"
                    >
                      <div className="mb-3 flex items-center gap-3">
                        <img
                          src={r.user?.avatar}
                          alt=""
                          className="h-10 w-10 rounded-full"
                        />
                        <div className="flex-1">
                          <div className="font-medium text-gray-900">{r.user?.username}</div>
                          <div className="text-xs text-gray-500">{formatDate(r.submittedAt || r.createdAt)}</div>
                        </div>
                        <div className="flex items-center gap-1 rounded-lg bg-indigo-50 px-2 py-1">
                          <Star className="h-3.5 w-3.5 text-indigo-600" />
                          <span className="text-sm font-semibold text-indigo-700">
                            {r.dimensions?.overall?.toFixed(1) || '-'}
                          </span>
                        </div>
                      </div>
                      {r.feedback?.pros?.length > 0 && (
                        <div className="text-sm text-gray-600 line-clamp-2">
                          👍 {r.feedback.pros[0]}
                        </div>
                      )}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="space-y-6">
            <div className="sticky top-24 space-y-6">
              <div className="rounded-2xl border border-gray-200 bg-white p-6">
                <h3 className="mb-4 font-semibold text-gray-900">内测申请</h3>

                <div className="mb-4 space-y-3">
                  <div>
                    <div className="mb-1.5 flex items-center justify-between text-sm">
                      <span className="text-gray-500 flex items-center gap-1">
                        <Users className="h-4 w-4" /> 内测名额
                      </span>
                      <span className="font-medium text-gray-900">
                        {game.currentPlayers} / {game.maxPlayers}
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                      <div
                        className={cn(
                          'h-full rounded-full transition-all',
                          progress >= 90 ? 'bg-red-500' : progress >= 70 ? 'bg-orange-500' : 'bg-indigo-500'
                        )}
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-center text-xs">
                    <div className="rounded-lg bg-gray-50 p-2">
                      <div className="font-semibold text-gray-900">{game.codeStats.available}</div>
                      <div className="text-gray-500">激活码剩余</div>
                    </div>
                    <div className="rounded-lg bg-gray-50 p-2">
                      <div className="font-semibold text-gray-900">{game.codeStats.claimed}</div>
                      <div className="text-gray-500">已领取</div>
                    </div>
                  </div>
                </div>

                {error && (
                  <div className="mb-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                    <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                    {error}
                  </div>
                )}

                {myCode ? (
                  <div className="space-y-4">
                    <div className="rounded-xl border-2 border-dashed border-indigo-200 bg-indigo-50/50 p-4">
                      <div className="mb-2 flex items-center justify-between">
                        <span className="text-xs font-medium text-indigo-600">你的激活码</span>
                        <span className={cn(
                          'rounded-full px-2 py-0.5 text-xs font-medium',
                          codeStatusConfig[myCode.status].bg,
                          codeStatusConfig[myCode.status].color
                        )}>
                          {codeStatusConfig[myCode.status].label}
                        </span>
                      </div>
                      <div className="mb-3 flex items-center gap-2">
                        <code className="flex-1 rounded-lg bg-white px-3 py-2 font-mono text-sm font-bold tracking-wider text-indigo-700">
                          {myCode.code}
                        </code>
                        <button
                          onClick={copyCode}
                          className="rounded-lg bg-indigo-600 p-2 text-white hover:bg-indigo-700 transition-colors"
                        >
                          {copied ? <CheckCircle className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                        </button>
                      </div>

                      {myReport ? (
                        <Link
                          to={`/reports/${myReport.id}`}
                          className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
                        >
                          <MessageSquare className="h-4 w-4" />
                          {reportStatusConfig[myReport.status].label === '待提交'
                            ? '去填写试玩报告'
                            : '查看我的报告'}
                        </Link>
                      ) : (
                        <Link
                          to="/my-codes"
                          className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
                        >
                          <MessageSquare className="h-4 w-4" />
                          提交试玩报告
                        </Link>
                      )}
                    </div>

                    {deadlineInfo && (
                      <div className={cn(
                        'rounded-xl p-4',
                        deadlineInfo.expired
                          ? 'bg-red-50 border border-red-200'
                          : deadlineInfo.hours < 12
                          ? 'bg-orange-50 border border-orange-200'
                          : 'bg-green-50 border border-green-200'
                      )}>
                        <div className={cn(
                          'flex items-center gap-2 text-sm font-semibold',
                          deadlineInfo.expired ? 'text-red-700' : deadlineInfo.hours < 12 ? 'text-orange-700' : 'text-green-700'
                        )}>
                          <Clock className="h-4 w-4" />
                          {deadlineInfo.expired ? '报告截止已超时' : '报告提交倒计时'}
                        </div>
                        {!deadlineInfo.expired && (
                          <div className={cn(
                            'mt-1 text-lg font-bold',
                            deadlineInfo.hours < 12 ? 'text-orange-600' : 'text-green-600'
                          )}>
                            {deadlineInfo.text}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ) : canClaim ? (
                  <button
                    onClick={handleClaim}
                    disabled={claiming}
                    className={cn(
                      'w-full rounded-xl py-3 font-semibold text-white transition-all',
                      claiming
                        ? 'bg-indigo-400 cursor-not-allowed'
                        : 'bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 shadow-lg hover:shadow-xl'
                    )}
                  >
                    {claiming ? '申请中...' : (
                      <span className="flex items-center justify-center gap-2">
                        <Ticket className="h-5 w-5" />
                        领取内测激活码
                      </span>
                    )}
                  </button>
                ) : !isAuthenticated ? (
                  <Link
                    to="/login"
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 py-3 font-semibold text-white hover:from-indigo-700 hover:to-purple-700"
                  >
                    登录后领取激活码
                  </Link>
                ) : user?.role === 'developer' ? (
                  <div className="rounded-xl bg-gray-50 p-4 text-center text-sm text-gray-600">
                    开发者账号无法领取激活码
                  </div>
                ) : (
                  <div className="rounded-xl bg-gray-50 p-4 text-center text-sm text-gray-600">
                    当前游戏不可申请
                  </div>
                )}

                {isAuthenticated && user?.role === 'player' && (
                  <div className="mt-4 rounded-lg bg-gray-50 p-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-gray-500">你的信誉</span>
                      <span className={cn('font-medium', reputationConfig[user.reputationLevel].color)}>
                        {reputationConfig[user.reputationLevel].label} · {user.reputationScore}分
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function InfoItem({
  icon, label, value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl bg-gray-50 p-4">
      <div className="mb-1 flex items-center gap-1.5 text-gray-500">
        <span className="text-gray-400">{icon}</span>
        <span className="text-xs">{label}</span>
      </div>
      <div className="text-sm font-semibold text-gray-900">{value}</div>
    </div>
  );
}
