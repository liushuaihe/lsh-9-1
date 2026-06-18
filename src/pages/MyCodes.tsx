import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import {
  Ticket, Copy, CheckCircle, Clock, AlertTriangle,
  FileText, ArrowRight, ExternalLink, Gamepad2
} from 'lucide-react';
import { userApi } from '../lib/api';
import { useAuthStore } from '../stores/authStore';
import type { ActivationCode, PlayTestReport } from '../types';
import {
  codeStatusConfig, reportStatusConfig, getTimeRemaining,
  formatDate, cn
} from '../lib/constants';

interface MyCode extends ActivationCode {
  game?: { id: string; title: string; coverImage: string };
  reportStatus?: string;
  reportId?: string;
  reportDeadline?: string;
}

export default function MyCodes() {
  const { user, isAuthenticated, isLoading: authLoading } = useAuthStore();
  const [codes, setCodes] = useState<MyCode[]>([]);
  const [reports, setReports] = useState<PlayTestReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'active' | 'done'>('all');

  useEffect(() => {
    if (isAuthenticated && user?.role === 'player') {
      loadData();
    }
  }, [isAuthenticated, user]);

  const loadData = async () => {
    const [codesRes, reportsRes] = await Promise.all([
      userApi.myCodes(),
      userApi.reputation(),
    ]);
    if (codesRes.success && Array.isArray(codesRes.data)) {
      setCodes(codesRes.data as MyCode[]);
    }
    setLoading(false);
  };

  const copyCode = (code: string, id: string) => {
    navigator.clipboard.writeText(code);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  if (authLoading) {
    return <div className="p-10 text-center text-gray-500">加载中...</div>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (user?.role !== 'player') {
    return <Navigate to="/" replace />;
  }

  const filteredCodes = codes
    .filter((c) => {
      if (filter === 'all') return true;
      if (filter === 'active') {
        return c.status === 'claimed' || (c.reportStatus === 'pending');
      }
      return c.status === 'used' || c.status === 'revoked' || c.status === 'expired';
    })
    .sort((a, b) =>
      new Date(b.claimedAt || b.createdAt).getTime() -
      new Date(a.claimedAt || a.createdAt).getTime()
    );

  const stats = {
    total: codes.length,
    active: codes.filter((c) => c.status === 'claimed' || c.reportStatus === 'pending').length,
    done: codes.filter((c) => c.status === 'used').length,
    revoked: codes.filter((c) => c.status === 'revoked').length,
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="flex items-center gap-2 text-3xl font-bold text-gray-900">
            <Ticket className="h-8 w-8 text-indigo-600" />
            我的激活码
          </h1>
          <p className="mt-2 text-gray-600">
            管理领取的激活码，在期限内提交试玩报告
          </p>
        </div>

        <div className="mb-6 grid gap-4 sm:grid-cols-4">
          <div className="rounded-xl border border-gray-200 bg-white p-4">
            <div className="text-sm text-gray-500">总领取</div>
            <div className="mt-1 text-2xl font-bold text-indigo-600">{stats.total}</div>
          </div>
          <div className="rounded-xl border border-gray-200 bg-white p-4">
            <div className="text-sm text-gray-500">待提交报告</div>
            <div className="mt-1 text-2xl font-bold text-yellow-600">{stats.active}</div>
          </div>
          <div className="rounded-xl border border-gray-200 bg-white p-4">
            <div className="text-sm text-gray-500">已完成</div>
            <div className="mt-1 text-2xl font-bold text-green-600">{stats.done}</div>
          </div>
          <div className="rounded-xl border border-gray-200 bg-white p-4">
            <div className="text-sm text-gray-500">已违约</div>
            <div className="mt-1 text-2xl font-bold text-red-600">{stats.revoked}</div>
          </div>
        </div>

        <div className="mb-4 flex gap-2">
          {[
            { value: 'all', label: '全部' },
            { value: 'active', label: '待提交' },
            { value: 'done', label: '已完成' },
          ].map((f) => (
            <button
              key={f.value}
              onClick={() => setFilter(f.value as any)}
              className={cn(
                'rounded-lg px-4 py-2 text-sm font-medium transition-colors',
                filter === f.value
                  ? 'bg-indigo-600 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-200'
              )}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="space-y-4">
          {loading ? (
            <div className="rounded-2xl border border-gray-200 bg-white p-12 text-center text-gray-500">
              加载中...
            </div>
          ) : filteredCodes.length > 0 ? (
            filteredCodes.map((code) => (
              <CodeCard
                key={code.id}
                code={code}
                copiedId={copiedId}
                onCopy={copyCode}
              />
            ))
          ) : (
            <div className="rounded-2xl border-2 border-dashed border-gray-200 bg-white py-16 text-center">
              <Ticket className="mx-auto h-12 w-12 text-gray-300" />
              <h3 className="mt-4 text-lg font-semibold text-gray-900">
                {filter === 'all' ? '你还没有领取激活码' : '没有符合条件的激活码'}
              </h3>
              <p className="mt-2 text-sm text-gray-500">
                去游戏列表发现感兴趣的内测游戏吧
              </p>
              <Link
                to="/games"
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                <Gamepad2 className="h-4 w-4" />
                浏览游戏
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function CodeCard({
  code, copiedId, onCopy,
}: {
  code: MyCode;
  copiedId: string | null;
  onCopy: (code: string, id: string) => void;
}) {
  const codeStatus = codeStatusConfig[code.status];
  const reportStatus = code.reportStatus
    ? reportStatusConfig[code.reportStatus as keyof typeof reportStatusConfig]
    : null;

  const deadline = code.reportDeadline ? getTimeRemaining(code.reportDeadline) : null;
  const isUrgent = deadline && !deadline.expired && deadline.hours < 12;
  const isPending = code.reportStatus === 'pending';

  return (
    <div className={cn(
      'overflow-hidden rounded-2xl border-2 transition-all',
      code.status === 'revoked'
        ? 'border-red-100 bg-red-50/30'
        : isPending && isUrgent
        ? 'border-orange-200 bg-orange-50/30'
        : isPending
        ? 'border-green-200 bg-green-50/30'
        : 'border-gray-200 bg-white'
    )}>
      <div className="p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <Link
            to={`/games/${code.game?.id}`}
            className="flex items-center gap-4 flex-1 min-w-0"
          >
            <img
              src={code.game?.coverImage}
              alt=""
              className="h-16 w-24 shrink-0 rounded-xl object-cover"
            />
            <div className="min-w-0">
              <h4 className="font-semibold text-gray-900 truncate">
                {code.game?.title || '未知游戏'}
              </h4>
              <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-gray-500">
                <span>领取时间: {code.claimedAt ? formatDate(code.claimedAt) : '-'}</span>
              </div>
            </div>
          </Link>

          <div className="flex items-center gap-3 sm:flex-col sm:items-end">
            <div className="flex gap-2">
              <span className={cn(
                'shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium',
                codeStatus.bg, codeStatus.color
              )}>
                {codeStatus.label}
              </span>
              {reportStatus && (
                <span className={cn(
                  'shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium',
                  reportStatus.bg, reportStatus.color
                )}>
                  报告: {reportStatus.label}
                </span>
              )}
            </div>
          </div>
        </div>

        {(code.status === 'claimed' || code.status === 'used') && (
          <div className="mt-4 flex flex-col gap-3 rounded-xl bg-white p-4 border border-gray-100 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <div className="shrink-0 rounded-lg bg-gray-100 p-2">
                <Ticket className="h-5 w-5 text-indigo-600" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-xs text-gray-500 mb-0.5">你的激活码</div>
                <code className="block font-mono text-sm font-bold text-indigo-700 tracking-wider truncate">
                  {code.code}
                </code>
              </div>
              <button
                onClick={() => onCopy(code.code, code.id)}
                className="shrink-0 inline-flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50"
              >
                {copiedId === code.id ? (
                  <><CheckCircle className="h-4 w-4 text-green-500" /> 已复制</>
                ) : (
                  <><Copy className="h-4 w-4" /> 复制</>
                )}
              </button>
            </div>

            {code.reportDeadline && (
              <div className={cn(
                'rounded-lg p-3 text-center sm:min-w-[180px]',
                deadline?.expired
                  ? 'bg-red-50 border border-red-200'
                  : isUrgent
                  ? 'bg-orange-50 border border-orange-200'
                  : 'bg-gray-50'
              )}>
                <div className={cn(
                  'flex items-center justify-center gap-1.5 text-xs font-medium',
                  deadline?.expired ? 'text-red-700' : isUrgent ? 'text-orange-700' : 'text-gray-600'
                )}>
                  <Clock className="h-3.5 w-3.5" />
                  报告截止时间
                </div>
                {deadline?.expired ? (
                  <div className="mt-0.5 text-sm font-bold text-red-600">已超时</div>
                ) : (
                  <div className={cn(
                    'mt-0.5 text-lg font-bold',
                    isUrgent ? 'text-orange-600' : 'text-indigo-600'
                  )}>
                    {deadline?.text}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {code.reportStatus === 'pending' && (
          <div className="mt-4 flex gap-3">
            <Link
              to={`/submit-report/${code.id}`}
              className={cn(
                'flex-1 inline-flex items-center justify-center gap-2 rounded-xl py-3 font-semibold text-white transition-all',
                isUrgent
                  ? 'bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600'
                  : 'bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700'
              )}
            >
              <FileText className="h-5 w-5" />
              {deadline?.expired ? '超时仍可提交（会记录超时）' : '立即提交试玩报告'}
            </Link>
          </div>
        )}

        {(code.status === 'used' || code.reportStatus === 'submitted' || code.reportStatus === 'evaluated') &&
          code.reportId && (
            <div className="mt-4 flex gap-3">
              <Link
                to={`/reports/${code.reportId}`}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 py-3 font-semibold text-indigo-700 hover:bg-indigo-100 transition-colors"
              >
                <ExternalLink className="h-5 w-5" />
                查看我的报告
              </Link>
            </div>
          )}

        {code.status === 'revoked' && (
          <div className="mt-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4">
            <AlertTriangle className="h-5 w-5 shrink-0 text-red-500 mt-0.5" />
            <div>
              <div className="text-sm font-semibold text-red-800">激活码已被回收</div>
              <div className="text-xs text-red-600 mt-0.5">
                由于超时未提交试玩报告，该激活码已被系统自动回收，信誉分已扣除30分。下次请在规定时间内完成报告。
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
