import { useState } from 'react';
import { Link, useNavigate, Navigate } from 'react-router-dom';
import {
  ArrowLeft, Plus, X, Image as ImageIcon, AlertTriangle,
  Clock, Award, Users
} from 'lucide-react';
import { gameApi } from '../lib/api';
import { useAuthStore } from '../stores/authStore';
import type { ReputationLevel } from '../types';
import { reputationConfig, cn } from '../lib/constants';

const ALL_GENRES = [
  'RPG', '动作', '冒险', '模拟经营', '策略',
  '解谜', '射击', '休闲', 'Roguelike', '独立',
  '开放世界', '像素', '治愈', '暗黑', '科幻', '剧情', '恐怖', '竞速'
];

const ALL_PLATFORMS = ['PC', 'PlayStation', 'Xbox', 'Switch', 'Mobile', 'VR'];

const REPUTATION_LEVELS: ReputationLevel[] = ['bronze', 'silver', 'gold', 'platinum', 'diamond'];

export default function CreateGame() {
  const { user, isAuthenticated, isLoading: authLoading } = useAuthStore();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    title: '',
    description: '',
    coverImage: '',
    genre: [] as string[],
    platform: [] as string[],
    maxPlayers: 50,
    reportDeadlineHours: 72,
    minReputationLevel: 'bronze' as ReputationLevel,
  });

  if (authLoading) {
    return <div className="p-10 text-center text-gray-500">加载中...</div>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (user?.role !== 'developer') {
    return <Navigate to="/" replace />;
  }

  const toggleArray = (arr: string[], value: string): string[] => {
    return arr.includes(value)
      ? arr.filter((v) => v !== value)
      : [...arr, value];
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!form.title.trim()) {
      setError('请输入游戏名称');
      return;
    }
    if (form.description.trim().length < 50) {
      setError('游戏描述至少需要50字');
      return;
    }
    if (form.genre.length === 0) {
      setError('请至少选择一个游戏类型');
      return;
    }
    if (form.platform.length === 0) {
      setError('请至少选择一个发布平台');
      return;
    }
    if (!form.coverImage.trim()) {
      form.coverImage = 'https://picsum.photos/800/500';
    }

    setLoading(true);
    const res = await gameApi.create(form);
    setLoading(false);

    if (res.success) {
      const gameId = (res.data as any).id;
      navigate(`/dashboard/games/${gameId}/codes`);
    } else {
      setError(res.error || '创建失败');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        <Link
          to="/dashboard"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-indigo-600"
        >
          <ArrowLeft className="h-4 w-4" />
          返回开发者后台
        </Link>

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">发布新游戏</h1>
          <p className="mt-2 text-gray-600">创建游戏内测页面，设置激活码与报告规则</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4">
              <AlertTriangle className="h-5 w-5 shrink-0 text-red-500 mt-0.5" />
              <div className="text-sm text-red-700">{error}</div>
            </div>
          )}

          <SectionCard title="基础信息" icon={<ImageIcon className="h-5 w-5" />}>
            <div className="space-y-5">
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">游戏名称 *</label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="例如：星辰幻境"
                  className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-900 placeholder:text-gray-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none transition-all"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  游戏描述 * <span className="font-normal text-gray-400">(至少50字)</span>
                </label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="详细介绍游戏的玩法、特色、故事背景等..."
                  rows={5}
                  className="w-full resize-none rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-900 placeholder:text-gray-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none transition-all"
                />
                <div className="mt-1 text-right text-xs text-gray-500">
                  {form.description.length} / 50
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  封面图片URL <span className="font-normal text-gray-400">(可选，留空使用默认)</span>
                </label>
                <input
                  type="url"
                  value={form.coverImage}
                  onChange={(e) => setForm({ ...form, coverImage: e.target.value })}
                  placeholder="https://..."
                  className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-900 placeholder:text-gray-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none transition-all"
                />
                {form.coverImage && (
                  <div className="mt-3 overflow-hidden rounded-xl border border-gray-200">
                    <img
                      src={form.coverImage}
                      alt="预览"
                      className="aspect-[21/9] w-full object-cover"
                      onError={(e) => ((e.target as HTMLImageElement).style.display = 'none')}
                    />
                  </div>
                )}
              </div>
            </div>
          </SectionCard>

          <SectionCard title="游戏类型与平台" icon={<Plus className="h-5 w-5" />}>
            <div className="space-y-5">
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  游戏类型 * (点击选择，可多选)
                </label>
                <div className="flex flex-wrap gap-2">
                  {ALL_GENRES.map((g) => {
                    const selected = form.genre.includes(g);
                    return (
                      <button
                        key={g}
                        type="button"
                        onClick={() => setForm({ ...form, genre: toggleArray(form.genre, g) })}
                        className={cn(
                          'rounded-lg border px-3.5 py-2 text-sm font-medium transition-all',
                          selected
                            ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                            : 'border-gray-200 bg-white text-gray-600 hover:bg-gray-50'
                        )}
                      >
                        {g}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  发布平台 * (点击选择，可多选)
                </label>
                <div className="flex flex-wrap gap-2">
                  {ALL_PLATFORMS.map((p) => {
                    const selected = form.platform.includes(p);
                    return (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setForm({ ...form, platform: toggleArray(form.platform, p) })}
                        className={cn(
                          'rounded-lg border px-4 py-2 text-sm font-medium transition-all',
                          selected
                            ? 'border-purple-500 bg-purple-50 text-purple-700'
                            : 'border-gray-200 bg-white text-gray-600 hover:bg-gray-50'
                        )}
                      >
                        {p}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </SectionCard>

          <SectionCard title="内测设置" icon={<Users className="h-5 w-5" />}>
            <div className="space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="mb-2 flex items-center gap-2 text-sm font-medium text-gray-700">
                    <Users className="h-4 w-4 text-gray-400" />
                    最大内测人数
                  </label>
                  <input
                    type="number"
                    min={5}
                    max={10000}
                    value={form.maxPlayers}
                    onChange={(e) => setForm({ ...form, maxPlayers: parseInt(e.target.value, 10) || 50 })}
                    className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none transition-all"
                  />
                </div>

                <div>
                  <label className="mb-2 flex items-center gap-2 text-sm font-medium text-gray-700">
                    <Clock className="h-4 w-4 text-gray-400" />
                    报告提交期限 (小时)
                  </label>
                  <input
                    type="number"
                    min={6}
                    max={720}
                    value={form.reportDeadlineHours}
                    onChange={(e) => setForm({ ...form, reportDeadlineHours: parseInt(e.target.value, 10) || 72 })}
                    className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 flex items-center gap-2 text-sm font-medium text-gray-700">
                  <Award className="h-4 w-4 text-gray-400" />
                  最低玩家信誉要求
                </label>
                <div className="grid grid-cols-5 gap-2">
                  {REPUTATION_LEVELS.map((level) => {
                    const selected = form.minReputationLevel === level;
                    const cfg = reputationConfig[level];
                    return (
                      <button
                        key={level}
                        type="button"
                        onClick={() => setForm({ ...form, minReputationLevel: level })}
                        className={cn(
                          'rounded-xl border p-3 text-center transition-all',
                          selected
                            ? 'border-indigo-500 bg-indigo-50 ring-2 ring-indigo-100'
                            : 'border-gray-200 bg-white hover:bg-gray-50'
                        )}
                      >
                        <div className={cn('text-sm font-bold', cfg.color)}>{cfg.label}</div>
                        <div className="mt-1 text-xs text-gray-500">{cfg.minScore}+ 分</div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </SectionCard>

          <div className="flex items-center justify-end gap-4 rounded-2xl border border-gray-200 bg-white p-5">
            <Link
              to="/dashboard"
              className="rounded-xl border border-gray-300 bg-white px-6 py-3 font-medium text-gray-700 hover:bg-gray-50 transition-colors"
            >
              取消
            </Link>
            <button
              type="submit"
              disabled={loading}
              className={cn(
                'inline-flex items-center gap-2 rounded-xl px-6 py-3 font-semibold text-white transition-all',
                loading
                  ? 'bg-indigo-400 cursor-not-allowed'
                  : 'bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 shadow-lg hover:shadow-xl'
              )}
            >
              {loading ? '创建中...' : (
                <>
                  <Plus className="h-5 w-5" />
                  创建游戏项目
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function SectionCard({
  title, icon, children,
}: {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-6">
      <h3 className="mb-5 flex items-center gap-2 text-lg font-bold text-gray-900">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
          {icon}
        </span>
        {title}
      </h3>
      {children}
    </div>
  );
}
