import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft, Trophy, FileText, Award, TrendingUp, Clock,
  User as UserIcon, AlertTriangle, Gamepad2, CheckCircle, XCircle
} from 'lucide-react';
import { userApi } from '../lib/api';
import type { User, ReputationLog, ViolationRecord, Game } from '../types';
import {
  reputationConfig, formatDate, formatRelativeTime,
  getReputationThreshold, cn
} from '../lib/constants';

export default function Profile() {
  const { id } = useParams<{ id: string }>();
  const [profile, setProfile] = useState<any>(null);
  const [reputation, setReputation] = useState<any>(null);
  const [games, setGames] = useState<Game[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) loadData();
  }, [id]);

  const loadData = async () => {
    const [profileRes] = await Promise.all([
      userApi.profile(id!),
    ]);
    if (profileRes.success) {
      setProfile(profileRes.data);
    }
    setLoading(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="mx-auto max-w-5xl px-4 animate-pulse">
          <div className="h-10 w-24 rounded bg-gray-200 mb-8" />
          <div className="rounded-2xl border border-gray-200 bg-white p-8">
            <div className="flex items-center gap-6">
              <div className="h-24 w-24 rounded-full bg-gray-200" />
              <div className="flex-1 space-y-3">
                <div className="h-6 w-48 rounded bg-gray-200" />
                <div className="h-4 w-32 rounded bg-gray-200" />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-gray-50 py-20 text-center">
        <UserIcon className="mx-auto h-12 w-12 text-gray-300" />
        <p className="mt-4 text-gray-500">用户不存在</p>
        <Link to="/" className="mt-4 inline-block text-indigo-600 hover:underline">
          返回首页
        </Link>
      </div>
    );
  }

  const repConfig = reputationConfig[profile.reputationLevel];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-indigo-600"
        >
          <ArrowLeft className="h-4 w-4" />
          返回首页
        </Link>

        <div className="overflow-hidden rounded-3xl border border-gray-200 bg-white">
          <div className="h-32 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500" />
          <div className="px-6 pb-6">
            <div className="-mt-12 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
                <img
                  src={profile.avatar}
                  alt={profile.username}
                  className="h-24 w-24 rounded-2xl border-4 border-white shadow-lg"
                />
                <div className="pb-2">
                  <h1 className="text-2xl font-bold text-gray-900">{profile.username}</h1>
                  <div className="mt-1 flex flex-wrap items-center gap-3">
                    <span className={cn(
                      'inline-flex items-center gap-1 rounded-full px-3 py-1 text-sm font-medium',
                      repConfig.bg,
                      repConfig.color,
                      repConfig.border,
                      'border'
                    )}>
                      <Trophy className="h-3.5 w-3.5" />
                      {repConfig.label}玩家
                    </span>
                    <span className="text-sm text-gray-500">
                      {profile.role === 'developer' ? '开发者账号' : '玩家账号'}
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex gap-6 pb-2">
                <StatMini label="信誉分" value={profile.reputationScore} color="indigo" />
                <StatMini label="提交报告" value={profile.reportCount || profile.totalReports} color="green" />
                <StatMini label="违约次数" value={profile.violationCount || profile.violations} color="red" />
              </div>
            </div>
          </div>
        </div>

        {profile.role === 'player' && (
          <div className="mt-6 grid gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2 space-y-6">
              <ReputationProgress profile={profile} />
              <ReputationHistory userId={id!} />
            </div>
            <div className="space-y-6">
              <ViolationList userId={id!} />
              <ReputationTips />
            </div>
          </div>
        )}

        {profile.role === 'developer' && (
          <div className="mt-6 space-y-6">
            <div className="rounded-2xl border border-gray-200 bg-white p-6">
              <h2 className="mb-4 flex items-center gap-2 text-xl font-bold text-gray-900">
                <Gamepad2 className="h-6 w-6 text-indigo-600" />
                发布的游戏 ({profile.gamesCount || 0})
              </h2>
              <div className="grid gap-4 sm:grid-cols-2">
                {games.length > 0 ? games.map((game) => (
                  <Link
                    key={game.id}
                    to={`/games/${game.id}`}
                    className="flex gap-3 rounded-xl border border-gray-200 p-3 hover:bg-gray-50 transition-colors"
                  >
                    <img
                      src={game.coverImage}
                      alt={game.title}
                      className="h-16 w-24 rounded-lg object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <h4 className="font-semibold text-gray-900 truncate">{game.title}</h4>
                      <p className="mt-1 text-xs text-gray-500 truncate">{game.description}</p>
                      <div className="mt-1 text-xs text-gray-500">
                        {game.currentPlayers}/{game.maxPlayers} 玩家
                      </div>
                    </div>
                  </Link>
                )) : (
                  <div className="sm:col-span-2 text-center py-8 text-gray-500">
                    暂无发布的游戏
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function StatMini({ label, value, color }: { label: string; value: number; color: string }) {
  const colors: Record<string, string> = {
    indigo: 'text-indigo-600',
    green: 'text-green-600',
    red: 'text-red-600',
  };
  return (
    <div className="text-center">
      <div className={cn('text-2xl font-bold', colors[color])}>{value}</div>
      <div className="text-xs text-gray-500">{label}</div>
    </div>
  );
}

function ReputationProgress({ profile }: { profile: any }) {
  const currentScore = profile.reputationScore;
  const currentLevel = profile.reputationLevel;
  const currentThreshold = getReputationThreshold(currentLevel);
  const nextThreshold = profile.nextThreshold;
  const progress = profile.progressToNext || 0;

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-6">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-lg font-bold text-gray-900">
          <TrendingUp className="h-5 w-5 text-indigo-600" />
          信誉进度
        </h2>
        <span className={cn('font-bold', reputationConfig[currentLevel].color)}>
          {reputationConfig[currentLevel].label}
        </span>
      </div>

      {nextThreshold > 0 ? (
        <>
          <div className="mb-2 flex justify-between text-sm">
            <span className="text-gray-500">{currentThreshold}分 · {reputationConfig[currentLevel].label}</span>
            <span className="text-gray-900 font-medium">{currentScore}分</span>
            <span className="text-gray-500">{nextThreshold}分 · 下一级</span>
          </div>
          <div className="relative h-4 overflow-hidden rounded-full bg-gray-100">
            <div
              className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="mt-2 text-center text-sm text-gray-500">
            距离下一级还差 <span className="font-semibold text-indigo-600">{nextThreshold - currentScore}</span> 分
          </div>
        </>
      ) : (
        <div className="text-center py-4">
          <Trophy className="mx-auto h-10 w-10 text-yellow-500 mb-2" />
          <div className="font-bold text-gray-900">已达到最高等级！</div>
          <div className="text-sm text-gray-500">继续保持卓越的报告质量</div>
        </div>
      )}
    </div>
  );
}

function ReputationHistory({ userId }: { userId: string }) {
  const [logs, setLogs] = useState<ReputationLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadLogs();
  }, [userId]);

  const loadLogs = async () => {
    const res = await userApi.reputation();
    if (res.success) {
      const data = res.data as any;
      setLogs(data.logs || []);
    }
    setLoading(false);
  };

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-6">
      <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-gray-900">
        <Award className="h-5 w-5 text-indigo-600" />
        信誉变动记录
      </h2>

      {loading ? (
        <div className="py-8 text-center text-gray-500">加载中...</div>
      ) : logs.length > 0 ? (
        <div className="space-y-2 max-h-96 overflow-y-auto pr-2">
          {logs.slice(0, 20).map((log) => (
            <div
              key={log.id}
              className="flex items-center gap-3 rounded-xl p-3 hover:bg-gray-50"
            >
              <div className={cn(
                'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg',
                log.change >= 0 ? 'bg-green-50' : 'bg-red-50'
              )}>
                {log.change >= 0 ? (
                  <CheckCircle className="h-4 w-4 text-green-600" />
                ) : (
                  <XCircle className="h-4 w-4 text-red-600" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-sm font-medium text-gray-900 truncate">
                  {log.reason}
                </div>
                <div className="text-xs text-gray-500 flex items-center gap-1 mt-0.5">
                  <Clock className="h-3 w-3" />
                  {formatRelativeTime(log.createdAt)}
                </div>
              </div>
              <div className={cn(
                'text-sm font-bold shrink-0',
                log.change >= 0 ? 'text-green-600' : 'text-red-600'
              )}>
                {log.change >= 0 ? '+' : ''}{log.change}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="py-8 text-center text-gray-500">
          暂无信誉变动记录
        </div>
      )}
    </div>
  );
}

function ViolationList({ userId }: { userId: string }) {
  const [violations, setViolations] = useState<ViolationRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [userId]);

  const loadData = async () => {
    const res = await userApi.reputation();
    if (res.success) {
      const data = res.data as any;
      setViolations(data.violationRecords || []);
    }
    setLoading(false);
  };

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-6">
      <h3 className="mb-4 flex items-center gap-2 font-bold text-gray-900">
        <AlertTriangle className="h-5 w-5 text-red-500" />
        违约记录
      </h3>
      {loading ? (
        <div className="py-4 text-center text-sm text-gray-500">加载中...</div>
      ) : violations.length > 0 ? (
        <div className="space-y-3 max-h-64 overflow-y-auto">
          {violations.slice(0, 10).map((v) => (
            <div key={v.id} className="rounded-lg border border-red-100 bg-red-50/50 p-3">
              <div className="text-sm font-medium text-red-800 line-clamp-2">
                {v.reason}
              </div>
              <div className="mt-1 flex items-center justify-between text-xs">
                <span className="text-red-600">-{v.penaltyPoints}分</span>
                <span className="text-gray-500">{formatDate(v.createdAt)}</span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-xl bg-green-50 p-4 text-center">
          <CheckCircle className="mx-auto h-8 w-8 text-green-500 mb-1" />
          <div className="text-sm font-medium text-green-700">无违约记录</div>
          <div className="text-xs text-green-600 mt-0.5">继续保持！</div>
        </div>
      )}
    </div>
  );
}

function ReputationTips() {
  return (
    <div className="rounded-2xl border border-gray-200 bg-gradient-to-br from-indigo-50 to-purple-50 p-6">
      <h3 className="mb-3 font-bold text-gray-900">💡 提升信誉小技巧</h3>
      <ul className="space-y-2 text-sm text-gray-700">
        <li className="flex gap-2">
          <span className="text-indigo-600 font-bold">✓</span>
          详细填写每一类反馈内容
        </li>
        <li className="flex gap-2">
          <span className="text-indigo-600 font-bold">✓</span>
          认真完成所有6个维度的评分
        </li>
        <li className="flex gap-2">
          <span className="text-indigo-600 font-bold">✓</span>
          保证充足的游戏试玩时长
        </li>
        <li className="flex gap-2">
          <span className="text-indigo-600 font-bold">✓</span>
          在截止时间前提交报告
        </li>
        <li className="flex gap-2">
          <span className="text-red-500 font-bold">✗</span>
          避免超时未提交报告（扣30分）
        </li>
      </ul>
    </div>
  );
}
