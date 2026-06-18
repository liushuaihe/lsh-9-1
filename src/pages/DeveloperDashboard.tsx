import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import {
  LayoutDashboard, Gamepad2, Users, FileText, Plus,
  Ticket, BarChart3, AlertTriangle, Eye, TrendingUp
} from 'lucide-react';
import { gameApi, userApi, reportApi } from '../lib/api';
import { useAuthStore } from '../stores/authStore';
import type { Game } from '../types';
import { gameStatusConfig, codeStatusConfig, cn, formatDate } from '../lib/constants';

export default function DeveloperDashboard() {
  const { user, isAuthenticated, isLoading: authLoading } = useAuthStore();
  const [myGames, setMyGames] = useState<Game[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isAuthenticated && user?.role === 'developer') {
      loadData();
    }
  }, [isAuthenticated, user]);

  const loadData = async () => {
    const [gamesRes, statsRes] = await Promise.all([
      gameApi.list({ developerId: user!.id }),
      userApi.stats(),
    ]);
    if (gamesRes.success && Array.isArray(gamesRes.data)) {
      setMyGames(gamesRes.data as Game[]);
    }
    if (statsRes.success) setStats(statsRes.data);
    setLoading(false);
  };

  if (authLoading) {
    return <div className="p-10 text-center text-gray-500">加载中...</div>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (user?.role !== 'developer') {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="flex items-center gap-2 text-3xl font-bold text-gray-900">
              <LayoutDashboard className="h-8 w-8 text-indigo-600" />
              开发者后台
            </h1>
            <p className="mt-2 text-gray-600">管理你的游戏内测项目与玩家反馈</p>
          </div>
          <Link
            to="/games/create"
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 font-semibold text-white shadow-lg hover:bg-indigo-700 transition-colors"
          >
            <Plus className="h-5 w-5" />
            发布新游戏
          </Link>
        </div>

        {stats && (
          <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              icon={<Gamepad2 className="h-6 w-6" />}
              label="我的游戏"
              value={myGames.length}
              color="indigo"
            />
            <StatCard
              icon={<Ticket className="h-6 w-6" />}
              label="总激活码"
              value={stats.totalCodes}
              color="purple"
            />
            <StatCard
              icon={<FileText className="h-6 w-6" />}
              label="收到报告"
              value={stats.totalReports}
              color="green"
            />
            <StatCard
              icon={<AlertTriangle className="h-6 w-6" />}
              label="今日违约"
              value={stats.violationsToday}
              color="red"
            />
          </div>
        )}

        <div className="grid gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <div className="rounded-2xl border border-gray-200 bg-white">
              <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
                <h2 className="flex items-center gap-2 text-lg font-bold text-gray-900">
                  <Gamepad2 className="h-5 w-5 text-indigo-600" />
                  我的游戏项目
                </h2>
                <Link
                  to="/games/create"
                  className="text-sm font-medium text-indigo-600 hover:text-indigo-700"
                >
                  + 创建
                </Link>
              </div>

              <div className="divide-y divide-gray-100">
                {loading ? (
                  <div className="p-8 text-center text-gray-500">加载中...</div>
                ) : myGames.length > 0 ? (
                  myGames.map((game) => (
                    <GameItem key={game.id} game={game} />
                  ))
                ) : (
                  <div className="p-12 text-center">
                    <Gamepad2 className="mx-auto h-12 w-12 text-gray-300" />
                    <p className="mt-4 text-gray-500">你还没有创建游戏项目</p>
                    <Link
                      to="/games/create"
                      className="mt-4 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
                    >
                      <Plus className="h-4 w-4" />
                      创建第一个游戏
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="rounded-2xl border border-gray-200 bg-white p-6">
              <h3 className="mb-4 flex items-center gap-2 font-bold text-gray-900">
                <TrendingUp className="h-5 w-5 text-green-600" />
                快速操作
              </h3>
              <div className="space-y-2">
                <Link
                  to="/games/create"
                  className="flex items-center gap-3 rounded-xl p-3 hover:bg-gray-50 transition-colors"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                    <Plus className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="font-medium text-gray-900">发布新游戏</div>
                    <div className="text-xs text-gray-500">创建内测项目页面</div>
                  </div>
                </Link>
              </div>
            </div>

            <div className="rounded-2xl border border-gray-200 bg-gradient-to-br from-indigo-50 to-purple-50 p-6">
              <h3 className="mb-3 font-bold text-gray-900">💡 小贴士</h3>
              <ul className="space-y-2 text-sm text-gray-700">
                <li className="flex gap-2">
                  <span className="text-indigo-600">•</span>
                  设置合理的报告期限让玩家有充足体验时间
                </li>
                <li className="flex gap-2">
                  <span className="text-indigo-600">•</span>
                  提高信誉门槛可筛选更认真的测试玩家
                </li>
                <li className="flex gap-2">
                  <span className="text-indigo-600">•</span>
                  系统会自动回收超时未提交报告的激活码
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({
  icon, label, value, color,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  color: string;
}) {
  const colors: Record<string, string> = {
    indigo: 'bg-indigo-50 text-indigo-600',
    purple: 'bg-purple-50 text-purple-600',
    green: 'bg-green-50 text-green-600',
    red: 'bg-red-50 text-red-600',
  };

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5">
      <div className={cn('mb-3 inline-flex h-11 w-11 items-center justify-center rounded-xl', colors[color])}>
        {icon}
      </div>
      <div className="text-3xl font-bold text-gray-900">{value}</div>
      <div className="mt-1 text-sm text-gray-500">{label}</div>
    </div>
  );
}

function GameItem({ game }: { game: Game }) {
  const status = gameStatusConfig[game.status];
  const progress = game.maxPlayers > 0 ? (game.currentPlayers / game.maxPlayers) * 100 : 0;

  return (
    <div className="p-4 transition-colors hover:bg-gray-50">
      <div className="flex gap-4">
        <img
          src={game.coverImage}
          alt={game.title}
          className="h-20 w-28 shrink-0 rounded-lg object-cover"
        />
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <h4 className="font-semibold text-gray-900 truncate">{game.title}</h4>
            <span className={cn('shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium', status.bg, status.color)}>
              {status.label}
            </span>
          </div>
          <p className="mt-1 text-sm text-gray-500 line-clamp-1">{game.description}</p>
          <div className="mt-2 flex items-center gap-4 text-xs text-gray-500">
            <span className="flex items-center gap-1">
              <Users className="h-3.5 w-3.5" />
              {game.currentPlayers}/{game.maxPlayers}
            </span>
            <span>{formatDate(game.updatedAt)}</span>
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-gray-100">
            <div
              className={cn(
                'h-full rounded-full',
                progress >= 90 ? 'bg-red-500' : progress >= 70 ? 'bg-orange-500' : 'bg-indigo-500'
              )}
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="mt-3 flex gap-2">
            <Link
              to={`/games/${game.id}`}
              className="inline-flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-100"
            >
              <Eye className="h-3.5 w-3.5" />
              查看
            </Link>
            <Link
              to={`/dashboard/games/${game.id}/codes`}
              className="inline-flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-100"
            >
              <Ticket className="h-3.5 w-3.5" />
              激活码
            </Link>
            <Link
              to={`/dashboard/games/${game.id}/reports`}
              className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-medium text-indigo-700 hover:bg-indigo-100"
            >
              <BarChart3 className="h-3.5 w-3.5" />
              报告
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
