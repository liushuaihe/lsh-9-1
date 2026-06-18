import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Filter, Grid3X3, Gamepad2, SlidersHorizontal, X } from 'lucide-react';
import { gameApi } from '../lib/api';
import GameCard from '../components/GameCard';
import type { Game, GameStatus, ReputationLevel } from '../types';
import { gameStatusConfig, reputationConfig, cn } from '../lib/constants';

export default function GameList() {
  const [games, setGames] = useState<Game[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<GameStatus | 'all'>('all');
  const [genreFilter, setGenreFilter] = useState<string>('');
  const [showFilters, setShowFilters] = useState(false);

  const allGenres = [
    'RPG', '动作', '冒险', '模拟经营', '策略',
    '解谜', '射击', '休闲', 'Roguelike', '独立',
    '开放世界', '像素', '治愈', '暗黑', '科幻', '剧情'
  ];

  const statuses: Array<{ value: GameStatus | 'all'; label: string }> = [
    { value: 'all', label: '全部' },
    { value: 'recruiting', label: '招募中' },
    { value: 'testing', label: '测试中' },
    { value: 'draft', label: '草稿' },
    { value: 'closed', label: '已结束' },
  ];

  useEffect(() => {
    loadGames();
  }, [statusFilter, genreFilter]);

  const loadGames = async () => {
    setLoading(true);
    const params: Record<string, string> = {};
    if (statusFilter !== 'all') params.status = statusFilter;
    if (genreFilter) params.genre = genreFilter;

    const res = await gameApi.list(params);
    if (res.success && Array.isArray(res.data)) {
      let filtered = res.data as Game[];
      if (search) {
        const searchLower = search.toLowerCase();
        filtered = filtered.filter(
          (g) =>
            g.title.toLowerCase().includes(searchLower) ||
            g.description.toLowerCase().includes(searchLower)
        );
      }
      setGames(filtered);
    }
    setLoading(false);
  };

  const clearFilters = () => {
    setStatusFilter('all');
    setGenreFilter('');
    setSearch('');
    setShowFilters(false);
  };

  const activeFilterCount =
    (statusFilter !== 'all' ? 1 : 0) +
    (genreFilter ? 1 : 0);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="border-b border-gray-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">发现内测游戏</h1>
              <p className="mt-2 text-gray-600">探索精彩的独立游戏，申请抢先体验资格</p>
            </div>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={cn(
                'inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition-colors md:hidden',
                showFilters
                  ? 'border-indigo-300 bg-indigo-50 text-indigo-700'
                  : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
              )}
            >
              <SlidersHorizontal className="h-4 w-4" />
              筛选
              {activeFilterCount > 0 && (
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-indigo-600 text-xs text-white">
                  {activeFilterCount}
                </span>
              )}
            </button>
          </div>

          <div className="flex flex-col gap-4 md:flex-row md:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && loadGames()}
                placeholder="搜索游戏名称或描述..."
                className="w-full rounded-xl border border-gray-300 bg-white py-3 pl-12 pr-4 text-gray-900 placeholder:text-gray-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none transition-all"
              />
            </div>
            <button
              onClick={loadGames}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700 transition-colors"
            >
              <Search className="h-4 w-4" />
              搜索
            </button>
          </div>

          <div className={cn('mt-4 space-y-4 md:block', showFilters ? 'block' : 'hidden md:block')}>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-medium text-gray-700 mr-2 flex items-center gap-1">
                <Filter className="h-4 w-4" />
                状态：
              </span>
              {statuses.map((s) => (
                <button
                  key={s.value}
                  onClick={() => setStatusFilter(s.value)}
                  className={cn(
                    'rounded-lg px-3 py-1.5 text-sm font-medium transition-colors',
                    statusFilter === s.value
                      ? 'bg-indigo-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  )}
                >
                  {s.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-start gap-2">
              <span className="text-sm font-medium text-gray-700 mr-2 mt-1 flex items-center gap-1 shrink-0">
                <Grid3X3 className="h-4 w-4" />
                类型：
              </span>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setGenreFilter('')}
                  className={cn(
                    'rounded-lg px-3 py-1.5 text-sm font-medium transition-colors',
                    !genreFilter
                      ? 'bg-indigo-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  )}
                >
                  全部
                </button>
                {allGenres.map((g) => (
                  <button
                    key={g}
                    onClick={() => setGenreFilter(genreFilter === g ? '' : g)}
                    className={cn(
                      'rounded-lg px-3 py-1.5 text-sm font-medium transition-colors',
                      genreFilter === g
                        ? 'bg-indigo-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    )}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>

            {activeFilterCount > 0 && (
              <div className="flex items-center gap-2">
                <button
                  onClick={clearFilters}
                  className="inline-flex items-center gap-1 text-sm font-medium text-gray-500 hover:text-gray-700"
                >
                  <X className="h-4 w-4" />
                  清除所有筛选
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
                <div className="aspect-[16/10] animate-pulse bg-gray-200" />
                <div className="p-4 space-y-3">
                  <div className="h-5 w-3/4 animate-pulse rounded bg-gray-200" />
                  <div className="h-4 w-full animate-pulse rounded bg-gray-200" />
                  <div className="h-4 w-2/3 animate-pulse rounded bg-gray-200" />
                </div>
              </div>
            ))}
          </div>
        ) : games.length > 0 ? (
          <>
            <div className="mb-4 text-sm text-gray-500">
              共找到 <span className="font-semibold text-gray-900">{games.length}</span> 个游戏
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {games.map((game) => (
                <GameCard key={game.id} game={game} />
              ))}
            </div>
          </>
        ) : (
          <div className="rounded-2xl border-2 border-dashed border-gray-200 bg-white py-20 text-center">
            <Gamepad2 className="mx-auto h-16 w-16 text-gray-300" />
            <h3 className="mt-4 text-xl font-semibold text-gray-900">暂无匹配的游戏</h3>
            <p className="mt-2 text-gray-500">尝试调整筛选条件或清除筛选器</p>
            {activeFilterCount > 0 && (
              <button
                onClick={clearFilters}
                className="mt-4 inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                <X className="h-4 w-4" />
                清除筛选
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
