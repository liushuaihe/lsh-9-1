import { useEffect, useState } from 'react';
import { Trophy, TrendingUp, FileText, Medal, Award, Crown } from 'lucide-react';
import { userApi } from '../lib/api';
import type { User } from '../types';
import { reputationConfig, cn } from '../lib/constants';
import { Link } from 'react-router-dom';

export default function Leaderboard() {
  const [type, setType] = useState<'reputation' | 'reports'>('reputation');
  const [players, setPlayers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [type]);

  const loadData = async () => {
    setLoading(true);
    const res = await userApi.leaderboard(type, 50);
    if (res.success && Array.isArray(res.data)) {
      setPlayers(res.data as User[]);
    }
    setLoading(false);
  };

  const getMedalColor = (idx: number) => {
    if (idx === 0) return 'from-yellow-400 to-yellow-600';
    if (idx === 1) return 'from-gray-300 to-gray-500';
    if (idx === 2) return 'from-orange-400 to-orange-600';
    return 'from-gray-100 to-gray-200';
  };

  const getMedalIcon = (idx: number) => {
    if (idx === 0) return <Crown className="h-6 w-6" />;
    if (idx <= 2) return <Medal className="h-5 w-5" />;
    return <span className="text-base font-bold">{idx + 1}</span>;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="border-b border-gray-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
            <div>
              <h1 className="flex items-center gap-2 text-3xl font-bold text-gray-900">
                <Trophy className="h-8 w-8 text-yellow-500" />
                玩家排行榜
              </h1>
              <p className="mt-2 text-gray-600">
                发现最活跃、信誉最高的优质内测玩家
              </p>
            </div>
            <div className="inline-flex rounded-xl bg-gray-100 p-1">
              <button
                onClick={() => setType('reputation')}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-medium transition-all',
                  type === 'reputation'
                    ? 'bg-white text-indigo-700 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                )}
              >
                <Award className="h-4 w-4" />
                信誉榜
              </button>
              <button
                onClick={() => setType('reports')}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-medium transition-all',
                  type === 'reports'
                    ? 'bg-white text-indigo-700 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                )}
              >
                <FileText className="h-4 w-4" />
                贡献榜
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-4 md:grid-cols-3 mb-8">
          {players.slice(0, 3).map((player, idx) => (
            <div
              key={player.id}
              className={cn(
                'relative overflow-hidden rounded-3xl border-2 p-6',
                idx === 0
                  ? 'border-yellow-200 bg-gradient-to-br from-yellow-50 via-white to-yellow-50 md:scale-105 md:-mt-4 z-10'
                  : idx === 1
                  ? 'border-gray-200 bg-gradient-to-br from-gray-50 via-white to-gray-50'
                  : 'border-orange-200 bg-gradient-to-br from-orange-50 via-white to-orange-50'
              )}
            >
              <div className={cn(
                'absolute -right-6 -top-6 h-24 w-24 rounded-full bg-gradient-to-br opacity-20',
                getMedalColor(idx)
              )} />
              <div className="relative">
                <div className="mb-4 flex items-center justify-between">
                  <div className={cn(
                    'inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-lg',
                    getMedalColor(idx)
                  )}>
                    {getMedalIcon(idx)}
                  </div>
                  <div className={cn(
                    'rounded-full px-3 py-1 text-xs font-bold',
                    reputationConfig[player.reputationLevel].bg,
                    reputationConfig[player.reputationLevel].color
                  )}>
                    {reputationConfig[player.reputationLevel].label}
                  </div>
                </div>

                <Link to={`/profile/${player.id}`} className="block">
                  <img
                    src={player.avatar}
                    alt={player.username}
                    className="mx-auto mb-3 h-20 w-20 rounded-full border-4 border-white shadow-lg"
                  />
                  <h3 className="text-center text-xl font-bold text-gray-900">
                    {player.username}
                  </h3>
                </Link>

                <div className="mt-4 grid grid-cols-2 gap-3 text-center">
                  <div className="rounded-xl bg-white/60 p-3">
                    <div className="text-2xl font-bold text-indigo-600">
                      {player.reputationScore}
                    </div>
                    <div className="text-xs text-gray-500">信誉分</div>
                  </div>
                  <div className="rounded-xl bg-white/60 p-3">
                    <div className="text-2xl font-bold text-green-600">
                      {player.totalReports}
                    </div>
                    <div className="text-xs text-gray-500">报告数</div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
          {loading ? (
            <div className="p-12 text-center text-gray-500">加载中...</div>
          ) : players.length > 0 ? (
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 w-20">
                    排名
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                    玩家
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 hidden md:table-cell">
                    等级
                  </th>
                  <th className="px-6 py-4 text-center text-xs font-semibold uppercase tracking-wider text-gray-500">
                    信誉分
                  </th>
                  <th className="px-6 py-4 text-center text-xs font-semibold uppercase tracking-wider text-gray-500">
                    报告数
                  </th>
                  <th className="px-6 py-4 text-center text-xs font-semibold uppercase tracking-wider text-gray-500">
                    违约
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {players.slice(3).map((player, idx) => {
                  const rank = idx + 4;
                  const rep = reputationConfig[player.reputationLevel];
                  return (
                    <tr key={player.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center">
                          <span className={cn(
                            'flex h-8 w-8 items-center justify-center rounded-lg text-sm font-bold',
                            rank <= 10 ? 'bg-indigo-50 text-indigo-600' : 'bg-gray-50 text-gray-500'
                          )}>
                            {rank}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <Link
                          to={`/profile/${player.id}`}
                          className="flex items-center gap-3"
                        >
                          <img
                            src={player.avatar}
                            alt=""
                            className="h-10 w-10 rounded-full border-2 border-white shadow"
                          />
                          <span className="font-medium text-gray-900 hover:text-indigo-600">
                            {player.username}
                          </span>
                        </Link>
                      </td>
                      <td className="px-6 py-4 hidden md:table-cell">
                        <span className={cn(
                          'inline-flex items-center rounded-full px-3 py-1 text-xs font-medium',
                          rep.bg, rep.color, rep.border, 'border'
                        )}>
                          {rep.label}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className="text-lg font-bold text-indigo-600">
                          {player.reputationScore}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className="text-lg font-bold text-green-600">
                          {player.totalReports}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className={cn(
                          'text-lg font-bold',
                          player.violations > 0 ? 'text-red-600' : 'text-gray-400'
                        )}>
                          {player.violations}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          ) : (
            <div className="p-12 text-center">
              <TrendingUp className="mx-auto h-12 w-12 text-gray-300" />
              <p className="mt-4 text-gray-500">暂无玩家数据</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
