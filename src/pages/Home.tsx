import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Gamepad2, Users, FileText, AlertTriangle, ArrowRight, Trophy, Sparkles, TrendingUp } from 'lucide-react';
import { userApi, gameApi } from '../lib/api';
import GameCard from '../components/GameCard';
import type { Game, DashboardStats, User } from '../types';
import { reputationConfig, cn } from '../lib/constants';

export default function Home() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [featuredGames, setFeaturedGames] = useState<Game[]>([]);
  const [topPlayers, setTopPlayers] = useState<User[]>([]);

  useEffect(() => {
    const loadData = async () => {
      const [statsRes, gamesRes, playersRes] = await Promise.all([
        userApi.stats(),
        gameApi.list({ status: 'recruiting' }),
        userApi.leaderboard('reputation', 5),
      ]);

      if (statsRes.success) setStats(statsRes.data as DashboardStats);
      if (gamesRes.success && Array.isArray(gamesRes.data)) {
        setFeaturedGames((gamesRes.data as Game[]).slice(0, 6));
      }
      if (playersRes.success && Array.isArray(playersRes.data)) {
        setTopPlayers(playersRes.data as User[]);
      }
    };
    loadData();
  }, []);

  return (
    <div className="min-h-screen">
      <section className="relative overflow-hidden bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500 py-20 px-4">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute left-10 top-10 h-72 w-72 rounded-full bg-white blur-3xl" />
          <div className="absolute right-10 bottom-10 h-96 w-96 rounded-full bg-pink-300 blur-3xl" />
        </div>
        <div className="relative mx-auto max-w-5xl text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-white/20 px-4 py-2 text-sm text-white backdrop-blur">
            <Sparkles className="h-4 w-4" />
            独立游戏内测分发与反馈社区
          </div>
          <h1 className="mb-6 text-4xl font-bold leading-tight text-white md:text-6xl">
            让好游戏遇见
            <span className="block bg-gradient-to-r from-yellow-200 to-pink-200 bg-clip-text text-transparent">
              最懂它的玩家
            </span>
          </h1>
          <p className="mx-auto mb-10 max-w-2xl text-lg text-white/80">
            开发者发布内测激活码，玩家获得抢先体验资格，基于信誉积分系统构建高信任度的游戏测评社区
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/games"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 font-semibold text-indigo-600 shadow-lg hover:bg-indigo-50 transition-colors"
            >
              <Gamepad2 className="h-5 w-5" />
              浏览内测游戏
              <ArrowRight className="h-5 w-5" />
            </Link>
            <Link
              to="/register"
              className="inline-flex items-center gap-2 rounded-xl border-2 border-white/50 bg-white/10 px-6 py-3 font-semibold text-white backdrop-blur hover:bg-white/20 transition-colors"
            >
              加入开发者
            </Link>
          </div>
        </div>
      </section>

      {stats && (
        <section className="mx-auto -mt-10 max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 gap-4 rounded-2xl border border-gray-200 bg-white p-6 shadow-lg md:grid-cols-4">
            <StatCard icon={Gamepad2} label="内测游戏" value={stats.totalGames} color="indigo" />
            <StatCard icon={Users} label="活跃玩家" value={stats.totalPlayers} color="green" />
            <StatCard icon={FileText} label="试玩报告" value={stats.totalReports} color="purple" />
            <StatCard icon={AlertTriangle} label="今日违约" value={stats.violationsToday} color="red" />
          </div>
        </section>
      )}

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 md:text-3xl">🔥 热门内测</h2>
            <p className="mt-2 text-gray-600">正在招募玩家的优质独立游戏</p>
          </div>
          <Link
            to="/games"
            className="inline-flex items-center gap-1 text-sm font-medium text-indigo-600 hover:text-indigo-700"
          >
            查看全部
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {featuredGames.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featuredGames.map((game) => (
              <GameCard key={game.id} game={game} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border-2 border-dashed border-gray-200 py-16 text-center">
            <Gamepad2 className="mx-auto h-12 w-12 text-gray-300" />
            <p className="mt-4 text-gray-500">暂无正在招募的游戏</p>
          </div>
        )}
      </section>

      <section className="bg-gray-50 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-2">
            <div>
              <div className="mb-8 flex items-center gap-2">
                <Trophy className="h-6 w-6 text-yellow-500" />
                <h2 className="text-2xl font-bold text-gray-900">信誉玩家排行榜</h2>
              </div>
              <p className="mb-6 text-gray-600">
                信誉积分越高，可申请的游戏越多，权益越大
              </p>
              <div className="space-y-3">
                {topPlayers.map((player, idx) => (
                  <div
                    key={player.id}
                    className="flex items-center gap-4 rounded-xl border border-gray-200 bg-white p-4 transition-all hover:shadow-md"
                  >
                    <div
                      className={cn(
                        'flex h-10 w-10 items-center justify-center rounded-full text-lg font-bold',
                        idx === 0
                          ? 'bg-yellow-100 text-yellow-700'
                          : idx === 1
                          ? 'bg-gray-100 text-gray-700'
                          : idx === 2
                          ? 'bg-orange-100 text-orange-700'
                          : 'bg-gray-50 text-gray-500'
                      )}
                    >
                      {idx + 1}
                    </div>
                    <img
                      src={player.avatar}
                      alt={player.username}
                      className="h-12 w-12 rounded-full border-2 border-white shadow"
                    />
                    <div className="flex-1">
                      <div className="font-medium text-gray-900">{player.username}</div>
                      <div className="text-sm text-gray-500">
                        提交报告 {player.totalReports} 次 · 违约 {player.violations} 次
                      </div>
                    </div>
                    <div
                      className={cn(
                        'rounded-lg px-3 py-2 text-right',
                        reputationConfig[player.reputationLevel].bg,
                        reputationConfig[player.reputationLevel].border,
                        'border'
                      )}
                    >
                      <div
                        className={cn(
                          'text-sm font-semibold',
                          reputationConfig[player.reputationLevel].color
                        )}
                      >
                        {reputationConfig[player.reputationLevel].label}
                      </div>
                      <div className="text-xs text-gray-500">
                        {player.reputationScore} 分
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <Link
                to="/leaderboard"
                className="mt-6 inline-flex items-center gap-1 text-sm font-medium text-indigo-600 hover:text-indigo-700"
              >
                <TrendingUp className="h-4 w-4" />
                查看完整排行榜
              </Link>
            </div>

            <div>
              <h2 className="mb-8 text-2xl font-bold text-gray-900">🎯 平台特色</h2>
              <div className="space-y-4">
                <FeatureCard
                  icon={<Gamepad2 className="h-6 w-6" />}
                  title="激活码分发管理"
                  desc="开发者批量生成激活码，设置最低信誉门槛，精准筛选高质量内测玩家"
                  color="indigo"
                />
                <FeatureCard
                  icon={<FileText className="h-6 w-6" />}
                  title="结构化试玩报告"
                  desc="6维度评分 + 4类结构化反馈 + 游戏时长，获取真实有效的深度评测"
                  color="purple"
                />
                <FeatureCard
                  icon={<AlertTriangle className="h-6 w-6" />}
                  title="自动违约回收"
                  desc="超时未提交报告自动回收激活码并扣除信誉分，保证资源不被浪费"
                  color="red"
                />
                <FeatureCard
                  icon={<Trophy className="h-6 w-6" />}
                  title="信誉积分体系"
                  desc="报告质量越高获得积分越多，高信誉玩家获得更多优质游戏体验资格"
                  color="yellow"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-gradient-to-r from-indigo-600 to-purple-600 p-8 text-center md:p-12">
          <h2 className="mb-4 text-3xl font-bold text-white">
            准备好加入我们了吗？
          </h2>
          <p className="mx-auto mb-8 max-w-xl text-lg text-white/80">
            无论你是想发布内测的独立开发者，还是热爱尝鲜的资深玩家，这里都有你的位置
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/register"
              className="rounded-xl bg-white px-6 py-3 font-semibold text-indigo-600 shadow-lg hover:bg-indigo-50 transition-colors"
            >
              立即注册账号
            </Link>
            <Link
              to="/games"
              className="rounded-xl border-2 border-white/50 bg-white/10 px-6 py-3 font-semibold text-white backdrop-blur hover:bg-white/20 transition-colors"
            >
              随便逛逛
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-gray-200 bg-white py-8">
        <div className="mx-auto max-w-7xl px-4 text-center text-sm text-gray-500 sm:px-6 lg:px-8">
          <p>© 2024 BetaHub · 独立游戏内测社区 · 用心连接开发者与玩家</p>
        </div>
      </footer>
    </div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  color,
}: {
  icon: any;
  label: string;
  value: number;
  color: string;
}) {
  const colors: Record<string, string> = {
    indigo: 'bg-indigo-50 text-indigo-600',
    green: 'bg-green-50 text-green-600',
    purple: 'bg-purple-50 text-purple-600',
    red: 'bg-red-50 text-red-600',
  };

  return (
    <div className="text-center">
      <div
        className={cn(
          'mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-xl',
          colors[color] || colors.indigo
        )}
      >
        <Icon className="h-5 w-5" />
      </div>
      <div className="text-2xl font-bold text-gray-900">{value}</div>
      <div className="text-sm text-gray-500">{label}</div>
    </div>
  );
}

function FeatureCard({
  icon,
  title,
  desc,
  color,
}: {
  icon: React.ReactNode;
  title: string;
  desc: string;
  color: string;
}) {
  const colors: Record<string, string> = {
    indigo: 'bg-indigo-50 text-indigo-600',
    purple: 'bg-purple-50 text-purple-600',
    red: 'bg-red-50 text-red-600',
    yellow: 'bg-yellow-50 text-yellow-600',
  };

  return (
    <div className="flex gap-4 rounded-xl border border-gray-200 bg-white p-5">
      <div className={cn('flex h-12 w-12 shrink-0 items-center justify-center rounded-xl', colors[color])}>
        {icon}
      </div>
      <div>
        <h3 className="mb-1 font-semibold text-gray-900">{title}</h3>
        <p className="text-sm text-gray-600">{desc}</p>
      </div>
    </div>
  );
}
