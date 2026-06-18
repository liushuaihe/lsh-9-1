import { useEffect, useState } from 'react';
import { useParams, Link, Navigate } from 'react-router-dom';
import {
  ArrowLeft, Ticket, Plus, Download, Copy, CheckCircle,
  Trash2, Search, Filter, Users
} from 'lucide-react';
import { gameApi } from '../lib/api';
import { useAuthStore } from '../stores/authStore';
import type { ActivationCode, Game, ActivationCodeStatus } from '../types';
import { codeStatusConfig, formatDate, cn } from '../lib/constants';

interface CodeWithUser extends ActivationCode {
  claimedByUser?: { id: string; username: string; avatar: string };
}

const STATUS_FILTERS: Array<{ value: ActivationCodeStatus | 'all'; label: string }> = [
  { value: 'all', label: '全部' },
  { value: 'available', label: '未领取' },
  { value: 'claimed', label: '已领取' },
  { value: 'used', label: '已使用' },
  { value: 'revoked', label: '已回收' },
  { value: 'expired', label: '已过期' },
];

export default function CodeManager() {
  const { id } = useParams<{ id: string }>();
  const { user, isAuthenticated, isLoading: authLoading } = useAuthStore();
  const [game, setGame] = useState<Game | null>(null);
  const [codes, setCodes] = useState<CodeWithUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [generateCount, setGenerateCount] = useState(50);
  const [statusFilter, setStatusFilter] = useState<ActivationCodeStatus | 'all'>('all');
  const [search, setSearch] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    if (id) loadData();
  }, [id]);

  const loadData = async () => {
    const [gameRes, codesRes] = await Promise.all([
      gameApi.get(id!),
      gameApi.getCodes(id!),
    ]);
    if (gameRes.success) {
      const gameData = gameRes.data as any;
      setGame({
        id: gameData.id,
        developerId: gameData.developerId,
        title: gameData.title,
        coverImage: gameData.coverImage,
        status: gameData.status,
        maxPlayers: gameData.maxPlayers,
        currentPlayers: gameData.currentPlayers,
        description: gameData.description,
        genre: gameData.genre,
        platform: gameData.platform,
        reportDeadlineHours: gameData.reportDeadlineHours,
        minReputationLevel: gameData.minReputationLevel,
        createdAt: gameData.createdAt,
        updatedAt: gameData.updatedAt,
      });
    }
    if (codesRes.success && Array.isArray(codesRes.data)) {
      setCodes(codesRes.data as CodeWithUser[]);
    }
    setLoading(false);
  };

  const handleGenerate = async () => {
    setGenerating(true);
    const res = await gameApi.generateCodes(id!, generateCount);
    setGenerating(false);
    if (res.success) {
      setShowModal(false);
      loadData();
    }
  };

  const copyCode = (code: string, id: string) => {
    navigator.clipboard.writeText(code);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const exportCodes = () => {
    const available = codes.filter((c) => c.status === 'available');
    const text = available.map((c) => c.code).join('\n');
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${game?.title || 'game'}-activation-codes.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (authLoading) {
    return <div className="p-10 text-center text-gray-500">加载中...</div>;
  }

  if (!isAuthenticated || user?.role !== 'developer') {
    return <Navigate to="/" replace />;
  }

  const filteredCodes = codes
    .filter((c) => statusFilter === 'all' || c.status === statusFilter)
    .filter(
      (c) =>
        search === '' ||
        c.code.toLowerCase().includes(search.toLowerCase()) ||
        c.claimedByUser?.username.toLowerCase().includes(search.toLowerCase())
    )
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

  const stats = {
    total: codes.length,
    available: codes.filter((c) => c.status === 'available').length,
    claimed: codes.filter((c) => c.status === 'claimed' || c.status === 'used').length,
    revoked: codes.filter((c) => c.status === 'revoked').length,
    expired: codes.filter((c) => c.status === 'expired').length,
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <Link
          to="/dashboard"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-indigo-600"
        >
          <ArrowLeft className="h-4 w-4" />
          返回开发者后台
        </Link>

        <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="flex items-center gap-2 text-3xl font-bold text-gray-900">
              <Ticket className="h-8 w-8 text-indigo-600" />
              激活码管理
            </h1>
            <p className="mt-2 text-gray-600">
              {game?.title} · 管理内测激活码分发
            </p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={exportCodes}
              disabled={stats.available === 0}
              className="inline-flex items-center gap-2 rounded-xl border border-gray-300 bg-white px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Download className="h-4 w-4" />
              导出可用
            </button>
            <button
              onClick={() => setShowModal(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg hover:bg-indigo-700 transition-colors"
            >
              <Plus className="h-4 w-4" />
              批量生成
            </button>
          </div>
        </div>

        <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <Stat label="总激活码" value={stats.total} />
          <Stat label="未领取" value={stats.available} color="green" />
          <Stat label="已领取/使用" value={stats.claimed} color="blue" />
          <Stat label="已回收" value={stats.revoked} color="red" />
          <Stat label="已过期" value={stats.expired} color="gray" />
        </div>

        <div className="mb-4 flex flex-col gap-4 rounded-2xl border border-gray-200 bg-white p-4 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="搜索激活码或玩家..."
              className="w-full rounded-xl border border-gray-300 bg-white py-2.5 pl-9 pr-4 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
          </div>
          <div className="flex items-center gap-2 overflow-x-auto">
            <Filter className="h-4 w-4 text-gray-400 shrink-0" />
            {STATUS_FILTERS.map((f) => (
              <button
                key={f.value}
                onClick={() => setStatusFilter(f.value)}
                className={cn(
                  'shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors',
                  statusFilter === f.value
                    ? 'bg-indigo-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                )}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                    激活码
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                    状态
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                    领取玩家
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                    领取时间
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                    报告截止
                  </th>
                  <th className="px-6 py-4 text-right text-xs font-semibold uppercase tracking-wider text-gray-500">
                    操作
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                      加载中...
                    </td>
                  </tr>
                ) : filteredCodes.length > 0 ? (
                  filteredCodes.map((code) => {
                    const status = codeStatusConfig[code.status];
                    return (
                      <tr key={code.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <code className="rounded-md bg-gray-100 px-2 py-1 font-mono text-sm font-semibold text-gray-700">
                              {code.code}
                            </code>
                            <button
                              onClick={() => copyCode(code.code, code.id)}
                              className="text-gray-400 hover:text-indigo-600"
                            >
                              {copiedId === code.id ? (
                                <CheckCircle className="h-4 w-4 text-green-500" />
                              ) : (
                                <Copy className="h-4 w-4" />
                              )}
                            </button>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className={cn('inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium', status.bg, status.color)}>
                            {status.label}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          {code.claimedByUser ? (
                            <div className="flex items-center gap-2">
                              <img
                                src={code.claimedByUser.avatar}
                                alt=""
                                className="h-7 w-7 rounded-full"
                              />
                              <Link
                                to={`/profile/${code.claimedByUser.id}`}
                                className="text-sm font-medium text-gray-900 hover:text-indigo-600"
                              >
                                {code.claimedByUser.username}
                              </Link>
                            </div>
                          ) : (
                            <span className="text-sm text-gray-400">-</span>
                          )}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600">
                          {code.claimedAt ? formatDate(code.claimedAt) : '-'}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600">
                          {code.reportDeadline ? formatDate(code.reportDeadline) : '-'}
                        </td>
                        <td className="px-6 py-4 text-right">
                          {code.status === 'available' && (
                            <button
                              onClick={() => copyCode(code.code, code.id)}
                              className="inline-flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50"
                            >
                              <Copy className="h-3.5 w-3.5" />
                              复制
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={6} className="px-6 py-16 text-center">
                      <Ticket className="mx-auto h-12 w-12 text-gray-300" />
                      <p className="mt-4 text-gray-500">暂无激活码记录</p>
                      <button
                        onClick={() => setShowModal(true)}
                        className="mt-4 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
                      >
                        <Plus className="h-4 w-4" />
                        生成激活码
                      </button>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-6 flex items-start justify-between">
              <div>
                <h3 className="text-xl font-bold text-gray-900">批量生成激活码</h3>
                <p className="mt-1 text-sm text-gray-500">生成新的内测激活码</p>
              </div>
              <button
                onClick={() => setShowModal(false)}
                className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
              >
                <Trash2 className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  生成数量
                </label>
                <input
                  type="number"
                  min={1}
                  max={500}
                  value={generateCount}
                  onChange={(e) => setGenerateCount(Math.max(1, Math.min(500, parseInt(e.target.value, 10) || 1)))}
                  className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none"
                />
                <div className="mt-1 text-xs text-gray-500">单次最多生成500个</div>
              </div>
            </div>

            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setShowModal(false)}
                className="flex-1 rounded-xl border border-gray-300 bg-white px-4 py-3 font-medium text-gray-700 hover:bg-gray-50"
              >
                取消
              </button>
              <button
                onClick={handleGenerate}
                disabled={generating}
                className={cn(
                  'flex-1 rounded-xl px-4 py-3 font-semibold text-white',
                  generating
                    ? 'bg-indigo-400 cursor-not-allowed'
                    : 'bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700'
                )}
              >
                {generating ? '生成中...' : '确认生成'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Stat({
  label, value, color = 'indigo',
}: {
  label: string;
  value: number;
  color?: string;
}) {
  const colors: Record<string, string> = {
    indigo: 'text-indigo-600',
    green: 'text-green-600',
    blue: 'text-blue-600',
    red: 'text-red-600',
    gray: 'text-gray-600',
  };

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4">
      <div className="text-sm text-gray-500">{label}</div>
      <div className={cn('mt-1 text-2xl font-bold', colors[color])}>{value}</div>
    </div>
  );
}
