import { useState, useEffect } from 'react';
import { useParams, Link, Navigate, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, FileText, Star, ThumbsUp, ThumbsDown, Bug,
  Lightbulb, Clock, Play, AlertCircle, CheckCircle, Send
} from 'lucide-react';
import { reportApi, gameApi } from '../lib/api';
import { useAuthStore } from '../stores/authStore';
import type { ReportDimensions, StructuredFeedback, ActivationCode, Game } from '../types';
import { dimensionLabels, cn, formatDate } from '../lib/constants';

const DIMENSION_KEYS: Array<keyof ReportDimensions> = [
  'gameplay', 'graphics', 'sound', 'story', 'performance', 'overall'
];

export default function SubmitReport() {
  const { codeId } = useParams<{ codeId: string }>();
  const { user, isAuthenticated, isLoading: authLoading } = useAuthStore();
  const navigate = useNavigate();
  const [code, setCode] = useState<(ActivationCode & {
    game?: { id: string; title: string; coverImage: string; reportDeadlineHours: number };
  }) | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [game, setGame] = useState<Game | null>(null);

  const [dimensions, setDimensions] = useState<ReportDimensions>({
    gameplay: 5, graphics: 5, sound: 5, story: 5, performance: 5, overall: 5
  });
  const [feedback, setFeedback] = useState<StructuredFeedback>({
    pros: [''], cons: [''], bugs: [''], suggestions: ['']
  });
  const [playtime, setPlaytime] = useState<number>(0);
  const [notes, setNotes] = useState('');

  useEffect(() => {
    loadData();
  }, [codeId]);

  const loadData = async () => {
    try {
      const codes = await gameApi.list();
      if (codes.success && Array.isArray(codes.data)) {
        for (const g of codes.data as Game[]) {
          try {
            const res = await gameApi.getCodes(g.id);
            if (res.success && Array.isArray(res.data)) {
              const found = (res.data as any[]).find((c) => c.id === codeId);
              if (found) {
                setCode({ ...found, game: { id: g.id, title: g.title, coverImage: g.coverImage, reportDeadlineHours: g.reportDeadlineHours } });
                setGame(g);
                break;
              }
            }
          } catch (_) {}
        }
      }
    } catch (_) {}
    setLoading(false);
  };

  if (authLoading) return <div className="p-10 text-center text-gray-500">加载中...</div>;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (user?.role !== 'player') return <Navigate to="/" replace />;

  const updateFeedbackArray = (
    key: keyof StructuredFeedback,
    index: number,
    value: string
  ) => {
    const newArr = [...feedback[key]];
    newArr[index] = value;
    setFeedback({ ...feedback, [key]: newArr });
  };

  const addFeedbackItem = (key: keyof StructuredFeedback) => {
    setFeedback({ ...feedback, [key]: [...feedback[key], ''] });
  };

  const removeFeedbackItem = (key: keyof StructuredFeedback, index: number) => {
    if (feedback[key].length <= 1) return;
    const newArr = feedback[key].filter((_, i) => i !== index);
    setFeedback({ ...feedback, [key]: newArr });
  };

  const validateAndSubmit = async () => {
    setError('');

    if (!code) {
      setError('激活码信息加载失败，请刷新页面');
      return;
    }

    if (playtime < 1) {
      setError('请填写实际游戏时长（至少1分钟）');
      return;
    }

    const cleanedFeedback: StructuredFeedback = {
      pros: feedback.pros.map((s) => s.trim()).filter((s) => s.length > 0),
      cons: feedback.cons.map((s) => s.trim()).filter((s) => s.length > 0),
      bugs: feedback.bugs.map((s) => s.trim()).filter((s) => s.length > 0),
      suggestions: feedback.suggestions.map((s) => s.trim()).filter((s) => s.length > 0),
    };

    const totalFilled =
      cleanedFeedback.pros.length +
      cleanedFeedback.cons.length +
      cleanedFeedback.bugs.length +
      cleanedFeedback.suggestions.length;

    if (totalFilled < 2) {
      setError('请至少填写2条以上的反馈内容（优点/缺点/Bug/建议）');
      return;
    }

    setSubmitting(true);
    const res = await reportApi.submit({
      activationCodeId: codeId!,
      dimensions,
      feedback: cleanedFeedback,
      playtime,
      additionalNotes: notes.trim(),
    });
    setSubmitting(false);

    if (res.success) {
      const data = res.data as any;
      if (data.reportId) {
        navigate(`/reports/${data.reportId}`);
      } else {
        navigate('/my-codes');
      }
    } else {
      setError(res.error || '提交失败，请重试');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="mx-auto max-w-4xl px-4 text-center text-gray-500">加载中...</div>
      </div>
    );
  }

  if (!code) {
    return (
      <div className="min-h-screen bg-gray-50 py-20">
        <div className="mx-auto max-w-lg px-4 text-center">
          <AlertCircle className="mx-auto h-12 w-12 text-red-400" />
          <h2 className="mt-4 text-xl font-bold text-gray-900">激活码不存在</h2>
          <p className="mt-2 text-gray-500">该激活码信息无法加载或已失效</p>
          <Link
            to="/my-codes"
            className="mt-4 inline-block rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            返回我的激活码
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        <Link
          to="/my-codes"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-indigo-600"
        >
          <ArrowLeft className="h-4 w-4" />
          返回我的激活码
        </Link>

        {code.game && (
          <div className="mb-6 overflow-hidden rounded-2xl border border-gray-200 bg-white">
            <div className="flex gap-4 p-5">
              <img
                src={code.game.coverImage}
                alt=""
                className="h-20 w-28 shrink-0 rounded-xl object-cover"
              />
              <div className="flex-1 min-w-0">
                <h1 className="flex items-center gap-2 text-2xl font-bold text-gray-900">
                  <FileText className="h-6 w-6 text-indigo-600" />
                  提交试玩报告
                </h1>
                <p className="mt-1 text-gray-600">
                  为【{code.game.title}】撰写你的内测体验
                </p>
                {code.reportDeadline && (
                  <p className="mt-2 flex items-center gap-1.5 text-sm text-orange-600">
                    <Clock className="h-4 w-4" />
                    请在 {formatDate(code.reportDeadline)} 前提交
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {error && (
          <div className="mb-6 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4">
            <AlertCircle className="h-5 w-5 shrink-0 text-red-500 mt-0.5" />
            <div className="text-sm text-red-700">{error}</div>
          </div>
        )}

        <div className="space-y-6">
          <SectionCard title="六维评分" icon={<Star className="h-5 w-5" />} subtitle="请为游戏的各个维度打分，1-10分">
            <div className="space-y-5">
              {DIMENSION_KEYS.map((key) => (
                <RatingRow
                  key={key}
                  label={dimensionLabels[key]}
                  value={dimensions[key]}
                  onChange={(v) => setDimensions({ ...dimensions, [key]: v })}
                />
              ))}
            </div>
          </SectionCard>

          <SectionCard title="结构化反馈" icon={<Lightbulb className="h-5 w-5" />} subtitle="请尽可能详细地描述，内容越多质量评分越高">
            <div className="space-y-6">
              <FeedbackGroup
                title="游戏优点"
                icon={<ThumbsUp className="h-4 w-4 text-green-600" />}
                inputBg="bg-green-50"
                items={feedback.pros}
                placeholder="比如：战斗系统流畅、剧情吸引人..."
                onChange={(i, v) => updateFeedbackArray('pros', i, v)}
                onAdd={() => addFeedbackItem('pros')}
                onRemove={(i) => removeFeedbackItem('pros', i)}
              />
              <FeedbackGroup
                title="不足之处"
                icon={<ThumbsDown className="h-4 w-4 text-red-600" />}
                inputBg="bg-red-50"
                items={feedback.cons}
                placeholder="比如：操作不够流畅、加载时间太长..."
                onChange={(i, v) => updateFeedbackArray('cons', i, v)}
                onAdd={() => addFeedbackItem('cons')}
                onRemove={(i) => removeFeedbackItem('cons', i)}
              />
              <FeedbackGroup
                title="遇到的Bug"
                icon={<Bug className="h-4 w-4 text-orange-600" />}
                inputBg="bg-orange-50"
                items={feedback.bugs}
                placeholder="描述触发条件和现象，若没有可留空"
                onChange={(i, v) => updateFeedbackArray('bugs', i, v)}
                onAdd={() => addFeedbackItem('bugs')}
                onRemove={(i) => removeFeedbackItem('bugs', i)}
              />
              <FeedbackGroup
                title="改进建议"
                icon={<Lightbulb className="h-4 w-4 text-blue-600" />}
                inputBg="bg-blue-50"
                items={feedback.suggestions}
                placeholder="比如：增加更多难度选项、优化教程..."
                onChange={(i, v) => updateFeedbackArray('suggestions', i, v)}
                onAdd={() => addFeedbackItem('suggestions')}
                onRemove={(i) => removeFeedbackItem('suggestions', i)}
              />
            </div>
          </SectionCard>

          <SectionCard title="试玩时长" icon={<Play className="h-5 w-5" />} subtitle="估算你的实际游戏时长（分钟）">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">游戏时长 (分钟)</label>
                <input
                  type="number"
                  min={0}
                  value={playtime}
                  onChange={(e) => setPlaytime(parseInt(e.target.value, 10) || 0)}
                  className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none"
                />
              </div>
              <div className="rounded-xl bg-gray-50 p-4 flex flex-col justify-center">
                <div className="text-sm text-gray-500">约等于</div>
                <div className="text-lg font-bold text-gray-900">
                  {Math.floor(playtime / 60)}小时 {playtime % 60}分钟
                </div>
                <div className="text-xs text-gray-400 mt-1">试玩越久报告参考价值越高</div>
              </div>
            </div>
          </SectionCard>

          <SectionCard title="补充说明" icon={<FileText className="h-5 w-5" />} subtitle="可填写其他想对开发者说的话（可选）">
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="尽情表达你对这款游戏的感受吧..."
              rows={6}
              className="w-full resize-none rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-900 placeholder:text-gray-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none"
            />
            <div className="mt-1 text-right text-xs text-gray-500">{notes.length} 字</div>
          </SectionCard>

          <div className="rounded-2xl border border-gray-200 bg-gradient-to-r from-indigo-50 to-purple-50 p-5">
            <div className="flex items-start gap-3">
              <CheckCircle className="h-6 w-6 shrink-0 text-indigo-600 mt-0.5" />
              <div>
                <h4 className="font-semibold text-gray-900">报告质量评分说明</h4>
                <p className="mt-1 text-sm text-gray-600">
                  系统将根据评分完整度（18%）、反馈数量（40%）、反馈类别覆盖（20%）、
                  试玩时长（10%）、补充说明（12%）自动计算质量分，
                  质量分越高获得的信誉积分奖励越多。
                </p>
              </div>
            </div>
          </div>

          <div className="flex gap-4 pb-8">
            <Link
              to="/my-codes"
              className="flex-1 rounded-xl border border-gray-300 bg-white px-6 py-3.5 text-center font-medium text-gray-700 hover:bg-gray-50"
            >
              保存草稿，稍后提交
            </Link>
            <button
              onClick={validateAndSubmit}
              disabled={submitting}
              className={cn(
                'flex-[2] inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3.5 font-semibold text-white transition-all',
                submitting
                  ? 'bg-indigo-400 cursor-not-allowed'
                  : 'bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 shadow-lg hover:shadow-xl'
              )}
            >
              {submitting ? (
                '提交中...'
              ) : (
                <>
                  <Send className="h-5 w-5" />
                  提交试玩报告
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function SectionCard({
  title, subtitle, icon, children,
}: {
  title: string;
  subtitle?: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-6">
      <div className="mb-5">
        <h3 className="flex items-center gap-2 text-lg font-bold text-gray-900">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
            {icon}
          </span>
          {title}
        </h3>
        {subtitle && <p className="mt-1 text-sm text-gray-500 ml-10">{subtitle}</p>}
      </div>
      {children}
    </div>
  );
}

function RatingRow({
  label, value, onChange,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
}) {
  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
      <div className="w-28 shrink-0 text-sm font-medium text-gray-700">{label}</div>
      <div className="flex-1 flex items-center gap-3">
        <div className="flex-1 relative">
          <input
            type="range"
            min={1}
            max={10}
            value={value}
            onChange={(e) => onChange(parseInt(e.target.value, 10))}
            className="w-full h-2 rounded-full appearance-none bg-gray-200 accent-indigo-600"
          />
          <div className="mt-1 flex justify-between text-xs text-gray-400">
            <span>1</span><span>2</span><span>3</span><span>4</span><span>5</span>
            <span>6</span><span>7</span><span>8</span><span>9</span><span>10</span>
          </div>
        </div>
        <div className={cn(
          'shrink-0 w-14 h-14 rounded-xl flex items-center justify-center text-xl font-bold',
          value >= 8 ? 'bg-green-50 text-green-600' :
          value >= 5 ? 'bg-yellow-50 text-yellow-600' :
          'bg-red-50 text-red-600'
        )}>
          {value}
        </div>
      </div>
    </div>
  );
}

function FeedbackGroup({
  title, icon, items, placeholder, inputBg, onChange, onAdd, onRemove,
}: {
  title: string;
  icon: React.ReactNode;
  items: string[];
  placeholder: string;
  inputBg: string;
  onChange: (index: number, value: string) => void;
  onAdd: () => void;
  onRemove: (index: number) => void;
}) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-sm font-semibold text-gray-700">
          {icon}
          {title}
        </div>
        <button
          type="button"
          onClick={onAdd}
          className="text-xs font-medium text-indigo-600 hover:text-indigo-700"
        >
          + 添加一条
        </button>
      </div>
      <div className="space-y-2">
        {items.map((item, idx) => (
          <div key={idx} className="flex gap-2">
            <input
              type="text"
              value={item}
              onChange={(e) => onChange(idx, e.target.value)}
              placeholder={placeholder}
              className={cn(
                'flex-1 rounded-xl border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 transition-all',
                inputBg
              )}
            />
            {items.length > 1 && (
              <button
                type="button"
                onClick={() => onRemove(idx)}
                className="rounded-xl px-3 text-gray-400 hover:bg-gray-100 hover:text-red-500"
              >
                ×
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
