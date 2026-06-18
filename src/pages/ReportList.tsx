import { useEffect, useState } from 'react';
import { useParams, Link, Navigate } from 'react-router-dom';
import {
  ArrowLeft, FileText, BarChart3, User as UserIcon, Star,
  ThumbsUp, ThumbsDown, Bug, Lightbulb, MessageSquare, Clock
} from 'lucide-react';
import { reportApi } from '../lib/api';
import { useAuthStore } from '../stores/authStore';
import type { PlayTestReport, ReportDimensions, StructuredFeedback } from '../types';
import { reportStatusConfig, dimensionLabels, formatDate, formatDuration, cn } from '../lib/constants';

export default function ReportList() {
  const { id } = useParams<{ id: string }>();
  const { user, isAuthenticated, isLoading: authLoading } = useAuthStore();
  const [reports, setReports] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) loadData();
  }, [id]);

  const loadData = async () => {
    const res = await reportApi.getByGame(id!);
    if (res.success) {
      const data = res.data as any;
      setReports(data.reports || []);
      setStats(data.stats || null);
    }
    setLoading(false);
  };

  if (authLoading) {
    return <div className="p-10 text-center text-gray-500">加载中...</div>;
  }

  if (!isAuthenticated || user?.role !== 'developer') {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <Link
          to="/dashboard"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-indigo-600"
        >
          <ArrowLeft className="h-4 w-4" />
          返回开发者后台
        </Link>

        <div className="mb-8">
          <h1 className="flex items-center gap-2 text-3xl font-bold text-gray-900">
            <FileText className="h-8 w-8 text-indigo-600" />
            试玩报告
          </h1>
          <p className="mt-2 text-gray-600">查看玩家提交的结构化反馈</p>
        </div>

        {stats && (
          <div className="mb-8 grid gap-4 rounded-2xl border border-gray-200 bg-white p-6 md:grid-cols-3">
            <div>
              <div className="text-sm text-gray-500">收到报告数</div>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-3xl font-bold text-indigo-600">{stats.total}</span>
                <span className="text-sm text-gray-500">份</span>
              </div>
            </div>
            <div>
              <div className="text-sm text-gray-500">平均质量评分</div>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-3xl font-bold text-green-600">
                  {stats.avgQuality > 0 ? stats.avgQuality.toFixed(1) : '-'}
                </span>
                <span className="text-sm text-gray-500">/ 100</span>
              </div>
            </div>
            <div>
              <div className="text-sm text-gray-500">玩家综合评分</div>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-3xl font-bold text-yellow-600">
                  {stats.avgDimensions ? (stats.avgDimensions.overall as number).toFixed(1) : '-'}
                </span>
                <span className="text-sm text-gray-500">/ 10</span>
              </div>
            </div>

            {stats.avgDimensions && (
              <div className="md:col-span-3">
                <div className="mb-2 text-sm font-medium text-gray-700">各维度平均评分</div>
                <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
                  {Object.entries(stats.avgDimensions).map(([key, value]) => (
                    <div key={key} className="rounded-lg bg-gray-50 p-3">
                      <div className="text-xs text-gray-500">{dimensionLabels[key] || key}</div>
                      <div className="mt-1 flex items-center gap-1">
                        <Star className="h-3.5 w-3.5 text-yellow-500" />
                        <span className="font-bold text-gray-900">
                          {(value as number).toFixed(1)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        <div className="space-y-4">
          {loading ? (
            <div className="rounded-2xl border border-gray-200 bg-white p-12 text-center text-gray-500">
              加载中...
            </div>
          ) : reports.length > 0 ? (
            reports.map((report) => (
              <ReportCard key={report.id} report={report} />
            ))
          ) : (
            <div className="rounded-2xl border-2 border-dashed border-gray-200 bg-white py-16 text-center">
              <FileText className="mx-auto h-12 w-12 text-gray-300" />
              <h3 className="mt-4 text-lg font-semibold text-gray-900">暂无报告</h3>
              <p className="mt-2 text-sm text-gray-500">
                玩家提交试玩报告后会在这里显示
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ReportCard({ report }: { report: any }) {
  const status = reportStatusConfig[report.status];
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white transition-all hover:shadow-md">
      <div
        className="cursor-pointer p-5"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <img
              src={report.user?.avatar}
              alt=""
              className="h-12 w-12 rounded-full border-2 border-white shadow"
            />
            <div>
              <div className="flex items-center gap-2">
                <Link
                  to={`/profile/${report.user?.id}`}
                  onClick={(e) => e.stopPropagation()}
                  className="font-semibold text-gray-900 hover:text-indigo-600"
                >
                  {report.user?.username}
                </Link>
                <span className={cn(
                  'rounded-full px-2 py-0.5 text-xs font-medium',
                  status.bg,
                  status.color
                )}>
                  {status.label}
                </span>
                {report.qualityScore !== undefined && (
                  <span className="rounded-full bg-green-50 px-2 py-0.5 text-xs font-medium text-green-700">
                    质量分 {report.qualityScore}
                  </span>
                )}
              </div>
              <div className="mt-1 flex items-center gap-3 text-xs text-gray-500">
                <span className="flex items-center gap-1">
                  <BarChart3 className="h-3.5 w-3.5" />
                  综合 {report.dimensions?.overall?.toFixed(1)}
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" />
                  试玩 {formatDuration(report.playtime || 0)}
                </span>
                <span>{formatDate(report.submittedAt || report.createdAt)}</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link
              to={`/reports/${report.id}`}
              onClick={(e) => e.stopPropagation()}
              className="inline-flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50"
            >
              <MessageSquare className="h-3.5 w-3.5" />
              详情
            </Link>
          </div>
        </div>

        <div className="mt-4">
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
            {Object.entries(report.dimensions || {}).map(([key, value]) => (
              <div key={key} className="rounded-lg bg-gray-50 p-2 text-center">
                <div className="text-xs text-gray-500 truncate">{dimensionLabels[key] || key}</div>
                <div className="mt-0.5 text-sm font-bold text-indigo-600">
                  {(value as number).toFixed(1)}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {expanded && (
        <div className="border-t border-gray-100 bg-gray-50/50 p-5 space-y-4">
          <FeedbackSection
            icon={<ThumbsUp className="h-4 w-4" />}
            title="游戏优点"
            items={report.feedback?.pros || []}
            color="green"
          />
          <FeedbackSection
            icon={<ThumbsDown className="h-4 w-4" />}
            title="不足之处"
            items={report.feedback?.cons || []}
            color="red"
          />
          <FeedbackSection
            icon={<Bug className="h-4 w-4" />}
            title="遇到的Bug"
            items={report.feedback?.bugs || []}
            color="orange"
          />
          <FeedbackSection
            icon={<Lightbulb className="h-4 w-4" />}
            title="改进建议"
            items={report.feedback?.suggestions || []}
            color="blue"
          />

          {report.additionalNotes && (
            <div className="rounded-xl bg-white p-4 border border-gray-100">
              <div className="mb-2 text-sm font-medium text-gray-700 flex items-center gap-1.5">
                <MessageSquare className="h-4 w-4 text-gray-400" />
                补充说明
              </div>
              <p className="text-sm text-gray-600 whitespace-pre-wrap">
                {report.additionalNotes}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function FeedbackSection({
  icon, title, items, color,
}: {
  icon: React.ReactNode;
  title: string;
  items: string[];
  color: string;
}) {
  if (!items || items.length === 0) return null;

  const colorMap: Record<string, string> = {
    green: 'bg-green-50 text-green-700 border-green-200',
    red: 'bg-red-50 text-red-700 border-red-200',
    orange: 'bg-orange-50 text-orange-700 border-orange-200',
    blue: 'bg-blue-50 text-blue-700 border-blue-200',
  };

  return (
    <div className={cn('rounded-xl border p-4', colorMap[color])}>
      <div className="mb-2 flex items-center gap-1.5 text-sm font-medium">
        {icon}
        {title} ({items.length})
      </div>
      <ul className="space-y-1.5 text-sm">
        {items.map((item, idx) => (
          <li key={idx} className="flex gap-2">
            <span className="opacity-60">•</span>
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
