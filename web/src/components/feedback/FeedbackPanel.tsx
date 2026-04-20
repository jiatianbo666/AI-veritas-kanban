import { useMemo, useState } from 'react';
import {
  BarChart,
  Bar,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type {
  Feedback,
  FeedbackCategory,
  FeedbackListFilters,
  Sentiment,
} from '@veritas-kanban/shared';
import { CheckCircle, MessageSquare, Star, Trash2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/useToast';
import {
  useCreateFeedback,
  useDeleteFeedback,
  useFeedbackAnalytics,
  useFeedbackList,
  useResolveFeedback,
  useUnresolvedFeedback,
} from '@/hooks/useFeedback';
import { useI18n } from '@/contexts/I18nContext';

const CATEGORIES: FeedbackCategory[] = ['quality', 'performance', 'accuracy', 'safety', 'ux'];
const SENTIMENTS: Sentiment[] = ['positive', 'neutral', 'negative'];
const SENTIMENT_COLORS: Record<Sentiment, string> = {
  positive: '#22c55e',
  neutral: '#64748b',
  negative: '#ef4444',
};
function getCategoryLabel(category: FeedbackCategory, t: (key: string) => string): string {
  return t(`feedback.categories.${category}`);
}

function getSentimentLabel(sentiment: Sentiment, t: (key: string) => string): string {
  return t(`feedback.sentiments.${sentiment}`);
}

// ─── Star Rating Input ────────────────────────────────────────────────────────

function StarRating({
  value,
  onChange,
  readOnly = false,
}: {
  value: number;
  onChange?: (rating: number) => void;
  readOnly?: boolean;
}) {
  const [hovered, setHovered] = useState(0);
  const { t } = useI18n();
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          disabled={readOnly}
          className={[
            'transition-colors',
            readOnly ? 'cursor-default' : 'cursor-pointer hover:text-yellow-400',
            star <= (readOnly ? value : hovered || value)
              ? 'text-yellow-400'
              : 'text-muted-foreground/30',
          ].join(' ')}
          onClick={() => onChange?.(star)}
          onMouseEnter={() => !readOnly && setHovered(star)}
          onMouseLeave={() => !readOnly && setHovered(0)}
          aria-label={t('feedback.rateStars', { count: star })}
        >
          <Star className="h-5 w-5 fill-current" />
        </button>
      ))}
    </div>
  );
}

// ─── Sentiment Badge ──────────────────────────────────────────────────────────

function SentimentBadge({ sentiment }: { sentiment: Sentiment }) {
  const { t } = useI18n();
  const colors: Record<Sentiment, string> = {
    positive: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
    neutral: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
    negative: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
  };
  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${colors[sentiment]}`}
    >
      {getSentimentLabel(sentiment, t)}
    </span>
  );
}

// ─── Submit Tab ───────────────────────────────────────────────────────────────

function SubmitTab() {
  const { toast } = useToast();
  const createFeedback = useCreateFeedback();
  const { t } = useI18n();

  const [taskId, setTaskId] = useState('');
  const [agent, setAgent] = useState('');
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<FeedbackCategory[]>([]);

  const toggleCategory = (cat: FeedbackCategory) => {
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskId.trim()) {
      toast({ title: t('feedback.taskIdRequired'), variant: 'destructive' });
      return;
    }
    if (rating === 0) {
      toast({ title: t('feedback.selectRating'), variant: 'destructive' });
      return;
    }
    try {
      await createFeedback.mutateAsync({
        taskId: taskId.trim(),
        agent: agent.trim() || undefined,
        rating,
        comment: comment.trim() || undefined,
        categories: selectedCategories,
      });
      toast({ title: t('feedback.submitted') });
      setTaskId('');
      setAgent('');
      setRating(0);
      setComment('');
      setSelectedCategories([]);
    } catch {
      toast({ title: t('feedback.submitFailed'), variant: 'destructive' });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5 p-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="taskId">{t('feedback.taskIdLabel')}</Label>
          <Input
            id="taskId"
            placeholder="task_xxx"
            value={taskId}
            onChange={(e) => setTaskId(e.target.value)}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="agent">{t('feedback.agentOptionalLabel')}</Label>
          <Input
            id="agent"
            placeholder="e.g. VERITAS"
            value={agent}
            onChange={(e) => setAgent(e.target.value)}
          />
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label>{t('feedback.ratingLabel')}</Label>
        <StarRating value={rating} onChange={setRating} />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label>{t('feedback.categoriesLabel')}</Label>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => toggleCategory(cat)}
              className={[
                'rounded-full border px-3 py-1 text-sm transition-colors',
                selectedCategories.includes(cat)
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-border bg-transparent hover:bg-muted',
              ].join(' ')}
            >
              {getCategoryLabel(cat, t)}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="comment">{t('feedback.commentLabel')}</Label>
        <Textarea
          id="comment"
          placeholder={t('feedback.commentPlaceholder')}
          rows={4}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
        />
      </div>

      <Button type="submit" disabled={createFeedback.isPending}>
        {createFeedback.isPending ? t('feedback.submitting') : t('feedback.submitFeedback')}
      </Button>
    </form>
  );
}

// ─── Browse Tab ───────────────────────────────────────────────────────────────

function BrowseTab() {
  const { toast } = useToast();
  const deleteFeedback = useDeleteFeedback();
  const resolveFeedback = useResolveFeedback();
  const { t } = useI18n();

  const [filters, setFilters] = useState<FeedbackListFilters>({});

  const { data: items = [], isLoading } = useFeedbackList(filters);

  const handleResolve = async (id: string) => {
    try {
      await resolveFeedback.mutateAsync(id);
      toast({ title: t('feedback.markedResolved') });
    } catch {
      toast({ title: t('feedback.resolveFailed'), variant: 'destructive' });
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteFeedback.mutateAsync(id);
      toast({ title: t('feedback.feedbackDeleted') });
    } catch {
      toast({ title: t('feedback.deleteFailed'), variant: 'destructive' });
    }
  };

  return (
    <div className="flex flex-col gap-4 p-4">
      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <Input
          placeholder={t('feedback.filterByAgent')}
          className="w-40"
          value={filters.agent ?? ''}
          onChange={(e) => setFilters((f) => ({ ...f, agent: e.target.value || undefined }))}
        />
        <Select
          value={filters.sentiment ?? 'all'}
          onValueChange={(val) =>
            setFilters((f) => ({
              ...f,
              sentiment: val === 'all' ? undefined : (val as Sentiment),
            }))
          }
        >
          <SelectTrigger className="w-36">
            <SelectValue placeholder={t('feedback.sentiment')} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('feedback.allSentiments')}</SelectItem>
            {SENTIMENTS.map((s) => (
              <SelectItem key={s} value={s}>
                {getSentimentLabel(s, t)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select
          value={filters.category ?? 'all'}
          onValueChange={(val) =>
            setFilters((f) => ({
              ...f,
              category: val === 'all' ? undefined : (val as FeedbackCategory),
            }))
          }
        >
          <SelectTrigger className="w-36">
            <SelectValue placeholder={t('feedback.category')} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('feedback.allCategories')}</SelectItem>
            {CATEGORIES.map((c) => (
              <SelectItem key={c} value={c}>
                {getCategoryLabel(c, t)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select
          value={filters.resolved !== undefined ? String(filters.resolved) : 'all'}
          onValueChange={(val) =>
            setFilters((f) => ({
              ...f,
              resolved: val === 'all' ? undefined : val === 'true',
            }))
          }
        >
          <SelectTrigger className="w-36">
            <SelectValue placeholder={t('feedback.status')} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('feedback.allStatuses')}</SelectItem>
            <SelectItem value="false">{t('feedback.unresolved')}</SelectItem>
            <SelectItem value="true">{t('feedback.resolved')}</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <p className="text-sm text-muted-foreground">{t('feedback.loading')}</p>
      ) : items.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t('feedback.noFeedbackFound')}</p>
      ) : (
        <ScrollArea className="h-[500px]">
          <div className="flex flex-col gap-3 pr-2">
            {items.map((item) => (
              <FeedbackCard
                key={item.id}
                item={item}
                onResolve={handleResolve}
                onDelete={handleDelete}
              />
            ))}
          </div>
        </ScrollArea>
      )}
    </div>
  );
}

function FeedbackCard({
  item,
  onResolve,
  onDelete,
}: {
  item: Feedback;
  onResolve: (id: string) => void;
  onDelete: (id: string) => void;
}) {
  const { t, locale } = useI18n();
  return (
    <div className="rounded-lg border bg-card p-4">
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <StarRating value={item.rating} readOnly />
            <SentimentBadge sentiment={item.sentiment} />
            {item.resolved && (
              <Badge variant="outline" className="text-green-600">
                {t('feedback.resolved')}
              </Badge>
            )}
          </div>
          <p className="text-xs text-muted-foreground">
            {t('feedback.taskPrefix')}: <span className="font-mono">{item.taskId}</span>
            {item.agent && (
              <>
                {' '}
                · {t('feedback.agentPrefix')}: <span className="font-medium">{item.agent}</span>
              </>
            )}{' '}
            · {new Date(item.createdAt).toLocaleDateString(locale === 'zh-CN' ? 'zh-CN' : 'en-US')}
          </p>
          {item.categories.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-1">
              {item.categories.map((cat) => (
                <Badge key={cat} variant="secondary" className="text-xs">
                  {getCategoryLabel(cat, t)}
                </Badge>
              ))}
            </div>
          )}
          {item.comment && (
            <p className="mt-2 text-sm text-foreground/90 whitespace-pre-wrap">{item.comment}</p>
          )}
        </div>
        <div className="flex gap-1 shrink-0">
          {!item.resolved && (
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 text-green-600 hover:text-green-700"
              title={t('feedback.markResolved')}
              onClick={() => onResolve(item.id)}
            >
              <CheckCircle className="h-4 w-4" />
            </Button>
          )}
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 text-destructive hover:text-destructive"
            title={t('feedback.deleteFeedback')}
            onClick={() => onDelete(item.id)}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}

// ─── Analytics Tab ────────────────────────────────────────────────────────────

function AnalyticsTab() {
  const { data: analytics, isLoading } = useFeedbackAnalytics();
  const { t } = useI18n();

  const sentimentChartData = useMemo(
    () =>
      analytics
        ? SENTIMENTS.map((s) => ({
            name: getSentimentLabel(s, t),
            count: analytics.sentimentBreakdown[s] ?? 0,
            fill: SENTIMENT_COLORS[s],
          }))
        : [],
    [analytics, t]
  );

  const categoryChartData = useMemo(
    () =>
      analytics
        ? CATEGORIES.map((cat) => ({
            name: getCategoryLabel(cat, t),
            count: analytics.categoryBreakdown[cat] ?? 0,
          }))
        : [],
    [analytics, t]
  );

  if (isLoading) {
    return <p className="p-4 text-sm text-muted-foreground">{t('feedback.loadingAnalytics')}</p>;
  }
  if (!analytics) {
    return <p className="p-4 text-sm text-muted-foreground">{t('feedback.noAnalyticsYet')}</p>;
  }

  return (
    <ScrollArea className="h-[600px]">
      <div className="flex flex-col gap-6 p-4">
        {/* Summary cards */}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <MetricCard label={t('feedback.totalFeedback')} value={analytics.totalFeedback} />
          <MetricCard
            label={t('feedback.averageRating')}
            value={`${analytics.averageRating.toFixed(2)} ★`}
          />
          <MetricCard label={t('feedback.unresolved')} value={analytics.unresolvedCount} />
          <MetricCard
            label={t('feedback.positiveRate')}
            value={`${analytics.totalFeedback > 0 ? Math.round(((analytics.sentimentBreakdown.positive ?? 0) / analytics.totalFeedback) * 100) : 0}%`}
          />
        </div>

        {/* Rating distribution */}
        <div>
          <h3 className="mb-3 text-sm font-semibold">{t('feedback.ratingDistribution')}</h3>
          <div className="flex flex-col gap-2">
            {[5, 4, 3, 2, 1].map((star) => {
              const entry = analytics.ratingDistribution.find((r) => r.star === star);
              const pct = entry?.percentage ?? 0;
              return (
                <div key={star} className="flex items-center gap-3 text-sm">
                  <span className="w-6 text-right text-muted-foreground">{star}★</span>
                  <div className="flex-1 h-2.5 rounded-full bg-muted overflow-hidden">
                    <div
                      className="h-full rounded-full bg-yellow-400"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="w-10 text-right text-muted-foreground">{pct.toFixed(0)}%</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Satisfaction trend */}
        {analytics.satisfactionTrends.length > 0 && (
          <div>
            <h3 className="mb-3 text-sm font-semibold">{t('feedback.satisfactionTrend')}</h3>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={analytics.satisfactionTrends}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} className="fill-muted-foreground" />
                <YAxis domain={[0, 5]} tick={{ fontSize: 11 }} className="fill-muted-foreground" />
                <Tooltip
                  formatter={(val) => [`${Number(val).toFixed(2)}`, t('feedback.averageRating')]}
                  contentStyle={{ fontSize: 12 }}
                />
                <Line
                  type="monotone"
                  dataKey="averageRating"
                  stroke="#0f766e"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                  activeDot={{ r: 5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Sentiment breakdown */}
        <div>
          <h3 className="mb-3 text-sm font-semibold">{t('feedback.sentimentBreakdown')}</h3>
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={sentimentChartData}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} className="fill-muted-foreground" />
              <YAxis tick={{ fontSize: 11 }} className="fill-muted-foreground" />
              <Tooltip contentStyle={{ fontSize: 12 }} />
              <Bar
                dataKey="count"
                name={t('common.metrics')}
                fill="#0f766e"
                radius={[3, 3, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Category breakdown */}
        <div>
          <h3 className="mb-3 text-sm font-semibold">{t('feedback.categoryBreakdown')}</h3>
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={categoryChartData}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} className="fill-muted-foreground" />
              <YAxis tick={{ fontSize: 11 }} className="fill-muted-foreground" />
              <Tooltip contentStyle={{ fontSize: 12 }} />
              <Bar
                dataKey="count"
                name={t('common.metrics')}
                fill="#2563eb"
                radius={[3, 3, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Per-agent scores */}
        {analytics.agentScores.length > 0 && (
          <div>
            <h3 className="mb-3 text-sm font-semibold">{t('feedback.perAgentScores')}</h3>
            <div className="flex flex-col gap-2">
              {analytics.agentScores.map((score) => (
                <div
                  key={score.agent}
                  className="flex items-center justify-between rounded border bg-card px-3 py-2 text-sm"
                >
                  <span className="font-medium">{score.agent}</span>
                  <div className="flex items-center gap-3">
                    <StarRating value={Math.round(score.averageRating)} readOnly />
                    <span className="text-muted-foreground">
                      {score.averageRating.toFixed(2)} ·{' '}
                      {t('feedback.reviews', { count: score.totalFeedback })}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </ScrollArea>
  );
}

function MetricCard({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-lg border bg-card p-3 text-center">
      <p className="text-2xl font-bold tabular-nums">{value}</p>
      <p className="mt-0.5 text-xs text-muted-foreground">{label}</p>
    </div>
  );
}

// ─── Main Panel ───────────────────────────────────────────────────────────────

export function FeedbackPanel() {
  const { data: unresolved = [] } = useUnresolvedFeedbackCount();
  const { t } = useI18n();

  return (
    <div className="flex flex-col gap-0 rounded-xl border bg-card shadow-sm">
      <div className="flex items-center gap-2 border-b px-4 py-3">
        <MessageSquare className="h-4 w-4 text-muted-foreground" />
        <h2 className="text-sm font-semibold">{t('feedback.panelTitle')}</h2>
        {unresolved.length > 0 && (
          <Badge variant="destructive" className="ml-auto text-xs">
            {t('feedback.unresolvedCount', { count: unresolved.length })}
          </Badge>
        )}
      </div>
      <Tabs defaultValue="submit">
        <TabsList className="mx-4 mt-3 mb-0">
          <TabsTrigger value="submit">{t('feedback.submit')}</TabsTrigger>
          <TabsTrigger value="browse">{t('feedback.browse')}</TabsTrigger>
          <TabsTrigger value="analytics">{t('feedback.analytics')}</TabsTrigger>
        </TabsList>
        <TabsContent value="submit">
          <SubmitTab />
        </TabsContent>
        <TabsContent value="browse">
          <BrowseTab />
        </TabsContent>
        <TabsContent value="analytics">
          <AnalyticsTab />
        </TabsContent>
      </Tabs>
    </div>
  );
}

// tiny hook used inline above
function useUnresolvedFeedbackCount() {
  return useUnresolvedFeedback(50);
}
