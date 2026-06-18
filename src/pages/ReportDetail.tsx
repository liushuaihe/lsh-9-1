import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft, Star, ThumbsUp, ThumbsDown, Bug, Lightbulb,
  FileText, Clock, Play, MessageSquare, BarChart3,
  CheckCircle, Award, User as UserIcon
} from 'lucide-react';
import { reportApi } from '../lib/api';
import type { PlayTestReport, ReportDimensions, StructuredFeedback } from '../types';
import {
  reportStatusConfig, dimensionLabels, formatDate, formatDuration, cn
} from '../lib/constants';

interface ReportDetail extends PlayTestReport {
  game?: { id: string; title: string; coverImage: string };
  user?: { id: string; username: string; avatar: string; reputationLevel: string };
  activationCode?: string;
}

export default function ReportDetail() {
  const { id } = useParams<{ id: string }>();
  const [report, setReport] = useState<ReportDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) loadReport();
  }, [id]);

  const loadReport = async () => {
    const res = await reportApi.get(id!);
    if (res.success) {
      setReport(res.data as ReportDetail);
    }
    setLoading(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="mx-auto max-w-4xl px-4 animate-pulse">
          <div className="h-8 w-24 rounded bg-gray-200 mb-8" />
          <div className="rounded-2xl border border-gray-200 bg-white p-8 space-y-6">
            <div className="h-8 w-1/2 rounded bg-gray-200" />
            <div className="h-40 w-full rounded bg-gray-100" />
          </div>
        </div>
      </div>
    );
  }

  if (!report) {
    return (
      <div className="min-h-screen bg-gray-50 py-20 text-center">
        <FileText className="mx-auto h-12 w-12 text-gray-300" />
        <h2 className="mt-4 text-xl font-semibold text-gray-900">报告不存在</h2>
        <p className="mt-2 text-gray-500">该报告无法访问或已被删除</p>
        <Link
          to="/"
          className="mt-4 inline-block rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          返回首页
        </Link>
      </div>
    );
  }

  const status = reportStatusConfig[report.status];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        <Link
          to={report.game?.id ? `/games/${report.game.id}` : '/games'}
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-indigo-600"
        >
          <ArrowLeft className="h-4 w-4" />
          {report.game ? `返回《${report.game.title}》` : '返回游戏列表'}
        </Link>

        <div className="overflow-hidden rounded-3xl border border-gray-200 bg-white">
          {report.game && (
            <div className="relative h-48 overflow-hidden bg-gray-100">
              <img
                src={report.game.coverImage}
                alt=""
                className="h-full w-full object-cover opacity-80"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
              <div className="absolute bottom-4 left-6 right-6">
                <Link
                  to={`/games/${report.game.id}`}
                  className="text-2xl font-bold text-white hover:text-indigo-200 transition-colors"
                >
                  《{report.game.title}》试玩报告
                </Link>
              </div>
            </div>
          )}

          <div className="p-6 sm:p-8">
            <div className="mb-8 flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-gray-100">
              <div className="flex items-center gap-4">
                {report.user && (
                  <Link to={`/profile/${report.user.id}`} className="flex items-center gap-3">
                    <img
                      src={report.user.avatar}
                      alt=""
                      className="h-12 w-12 rounded-full border-2 border-white shadow"
                    />
                    <div>
                      <div className="font-semibold text-gray-900">{report.user.username}</div>
                      <div className="text-xs text-gray-500">试玩玩家</div>
                    </div>
                  </Link>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <span className={cn(
                  'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-medium',
                  status.bg, status.color
                )}>
                  {status.label}
                </span>
                {report.qualityScore !== undefined && (
                  <div className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 px-4 py-2">
                    <Award className="h-4 w-4 text-green-600" />
                    <div className="text-right">
                      <div className="text-xs text-green-600">质量评分</div>
                      <div className="text-lg font-bold text-green-700">
                        {report.qualityScore}
                        <span className="text-xs font-normal text-green-500">/100</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="mb-8 grid gap-4 sm:grid-cols-3">
              <InfoTile
                icon={<Clock className="h-5 w-5" />}
                label="提交时间"
                value={report.submittedAt ? formatDate(report.submittedAt) : '-'}
              />
              <InfoTile
                icon={<Play className="h-5 w-5" />}
                label="游戏时长"
                value={report.playtime > 0 ? formatDuration(report.playtime) : '-'}
              />
              <InfoTile
                icon={<MessageSquare className="h-5 w-5" />}
                label="综合评分"
                value={report.dimensions.overall > 0 ? `${report.dimensions.overall.toFixed(1)} / 10` : '-'}
              />
            </div>

            <div className="mb-8">
              <h2 className="mb-4 flex items-center gap-2 text-xl font-bold text-gray-900">
                <BarChart3 className="h-6 w-6 text-indigo-600" />
                多维度评分
              </h2>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {Object.entries(report.dimensions).map(([key, value]) => (
                  <DimensionCard
                    key={key}
                    label={dimensionLabels[key] || key}
                    score={value as number}
                  />
                ))}
              </div>
            </div>

            <div className="mb-8 space-y-4">
              <h2 className="flex items-center gap-2 text-xl font-bold text-gray-900">
                <MessageSquare className="h-6 w-6 text-indigo-600" />
                结构化反馈
              </h2>

              <FeedbackBlock
                title="游戏优点"
                icon={<ThumbsUp className="h-5 w-5" />}
                items={report.feedback.pros}
                color="green"
                emptyText="玩家未填写优点"
              />

              <FeedbackBlock
                title="不足之处"
                icon={<ThumbsDown className="h-5 w-5" />}
                items={report.feedback.cons}
                color="red"
                emptyText="玩家未填写缺点"
              />

              <FeedbackBlock
                title="遇到的Bug"
                icon={<Bug className="h-5 w-5" />}
                items={report.feedback.bugs}
                color="orange"
                emptyText="未发现明显Bug"
              />

              <FeedbackBlock
                title="改进建议"
                icon={<Lightbulb className="h-5 w-5" />}
                items={report.feedback.suggestions}
                color="blue"
                emptyText="玩家未提供建议"
              />
            </div>

            {report.additionalNotes && (
              <div className="rounded-2xl border border-gray-200 bg-gray-50/50 p-6">
                <h2 className="mb-3 flex items-center gap-2 text-lg font-bold text-gray-900">
                  <FileText className="h-5 w-5 text-gray-500" />
                  补充说明
                </h2>
                <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">
                  {report.additionalNotes}
                </p>
              </div>
            )}

            {report.activationCode && (
              <div className="mt-8 rounded-2xl border border-dashed border-gray-300 bg-gray-50 p-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-500">关联激活码</span>
                  <code className="font-mono text-sm font-semibold text-gray-700 tracking-wider">
                    {report.activationCode}
                  </code>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function InfoTile({
  icon, label, value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl border border-gray-200 bg-gray-50/50 p-4">
      <div className="mb-1 flex items-center gap-1.5 text-xs text-gray-500">
        <span className="text-gray-400">{icon}</span>
        {label}
      </div>
      <div className="font-semibold text-gray-900">{value}</div>
    </div>
  );
}

function DimensionCard({ label, score }: { label: string; score: number }) {
  const percentage = score * 10;
  return (
    <div className="rounded-xl border border-gray-200 p-4">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-sm font-medium text-gray-700">{label}</span>
        <span className={cn(
          'inline-flex items-center gap-1 font-bold',
          score >= 8 ? 'text-green-600' : score >= 5 ? 'text-yellow-600' : 'text-red-600'
        )}>
          <Star className="h-3.5 w-3.5" />
          {score.toFixed(1)}
        </span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-gray-100">
        <div
          className={cn(
            'h-full rounded-full transition-all',
            score >= 8 ? 'bg-gradient-to-r from-green-400 to-emerald-500' :
            score >= 5 ? 'bg-gradient-to-r from-yellow-400 to-orange-500' :
            'bg-gradient-to-r from-red-400 to-rose-500'
          )}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

function FeedbackBlock({
  title, icon, items, color, emptyText,
}: {
  title: string;
  icon: React.ReactNode;
  items: string[];
  color: string;
  emptyText: string;
}) {
  const colorMap: Record<string, { bg: string; border: string; text: string; icon: string }> = {
    green: {
      bg: 'bg-green-50/50',
      border: 'border-green-200',
      text: 'text-green-700',
      icon: 'text-green-600',
    },
    red: {
      bg: 'bg-red-50/50',
      border: 'border-red-200',
      text: 'text-red-700',
      icon: 'text-red-600',
    },
    orange: {
      bg: 'bg-orange-50/50',
      border: 'border-orange-200',
      text: 'text-orange-700',
      icon: 'text-orange-600',
    },
    blue: {
      bg: 'bg-blue-50/50',
      border: 'border-blue-200',
      text: 'text-blue-700',
      icon: 'text-blue-600',
    },
  };
  const c = colorMap[color];

  return (
    <div className={cn('rounded-2xl border p-5', c.bg, c.border)}>
      <h3 className={cn('mb-3 flex items-center gap-2 font-semibold', c.text)}>
        <span className={c.icon}>{icon}</span>
        {title}
        {items.length > 0 && (
          <span className="ml-auto text-xs bg-white/60 px-2 py-0.5 rounded-full">
            {items.length}条
          </span>
        )}
      </h3>
      {items.length > 0 ? (
        <ul className="space-y-2">
          {items.map((item, idx) => (
            <li
              key={idx}
              className="flex items-start gap-3 rounded-xl bg-white/60 p-3 text-sm text-gray-700"
            >
              <CheckCircle className={cn('h-4 w-4 mt-0.5 shrink-0', c.icon)} />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-gray-400 italic">{emptyText}</p>
      )}
    </div>
  );
}
