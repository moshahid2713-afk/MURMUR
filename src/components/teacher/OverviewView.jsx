import {
  Users,
  MessageSquare,
  CheckCircle2,
  AlertTriangle,
  ArrowUpRight,
  Check,
  Radio,
} from 'lucide-react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';
import { useMurmur } from '../../context/MurmurContext';
import { FEEDBACK_TYPES } from '../../data/demoData';
import Badge from '../common/Badge';

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div className="rounded-xl border border-slate-700/80 bg-[#0B1120]/95 px-3 py-2 text-xs shadow-xl">
      {label && <p className="mb-1 font-semibold text-white">{label}</p>}
      {payload.map((entry) => (
        <div key={entry.name} className="flex items-center justify-between gap-4 py-0.5">
          <span className="text-slate-300">{entry.name}:</span>
          <span className="font-mono font-semibold text-white">{entry.value}</span>
        </div>
      ))}
    </div>
  );
}

export default function OverviewView() {
  const {
    activeTeacherSession,
    getSessionMetrics,
    setTeacherTab,
    toggleResolveFeedback,
    settings,
  } = useMurmur();

  if (!activeTeacherSession) {
    return (
      <div className="murmur-surface rounded-2xl p-8 text-center">
        <p className="text-sm text-slate-300">No session selected. Create a new session to begin.</p>
      </div>
    );
  }

  const metrics = getSessionMetrics(activeTeacherSession.id);
  const recentFeed = metrics.sessionResponses.slice(0, 6);
  const highConfusion = metrics.confusionPct >= settings.confusionAlertThreshold;

  const kpis = [
    {
      label: 'Total Responses',
      value: metrics.totalResponses,
      sub: 'Anonymous signals logged',
      icon: MessageSquare,
      accent: 'text-indigo-300 bg-indigo-500/12 border-indigo-500/25',
    },
    {
      label: 'Understanding',
      value: `${metrics.understandingPct}%`,
      sub: `${metrics.counts.understand} “I understand” taps`,
      icon: CheckCircle2,
      accent: 'text-emerald-300 bg-emerald-500/12 border-emerald-500/25',
    },
    {
      label: 'Confusion & Pacing',
      value: `${metrics.confusionPct}%`,
      sub: `${metrics.counts.confused + metrics.counts.explain_again} need clarity`,
      icon: AlertTriangle,
      accent: highConfusion
        ? 'text-amber-300 bg-amber-500/15 border-amber-500/35'
        : 'text-slate-300 bg-slate-800/80 border-slate-700',
    },
    {
      label: 'Active Students',
      value: metrics.activeStudents,
      sub: `${activeTeacherSession.room} · Demo roster`,
      icon: Users,
      accent: 'text-sky-300 bg-sky-500/12 border-sky-500/25',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Live classroom pulse alert bar */}
      <div className="murmur-surface-elevated flex flex-col justify-between gap-4 rounded-2xl p-5 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={activeTeacherSession.isActive ? 'emerald' : 'amber'} dot pulse={activeTeacherSession.isActive}>
              {activeTeacherSession.isActive ? 'Live Classroom Pulse' : 'Session Paused'}
            </Badge>
            <span className="text-xs text-slate-400">
              Active Topic: <strong className="text-white">{activeTeacherSession.currentTopic}</strong>
            </span>
          </div>
          <p className="text-xs text-slate-400">
            {highConfusion
              ? `Heads up: ${metrics.confusionPct}% of signals indicate confusion or pacing requests (threshold ${settings.confusionAlertThreshold}%).`
              : 'Classroom comprehension is steady. Students can send live updates from the Student Portal.'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setTeacherTab('live')}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-indigo-400/30 bg-indigo-500/15 px-3.5 py-2 text-xs font-semibold text-indigo-200 hover:bg-indigo-500/25 transition-colors cursor-pointer"
        >
          <Radio className="h-3.5 w-3.5" />
          Manage Live Topic
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div key={kpi.label} className="murmur-surface rounded-2xl p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-400">{kpi.label}</span>
                <div
                  className={`flex h-8 w-8 items-center justify-center rounded-lg border ${kpi.accent}`}
                >
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-3 font-mono text-3xl font-bold tabular-nums text-white">
                {kpi.value}
              </p>
              <p className="mt-1 text-xs text-slate-400">{kpi.sub}</p>
            </div>
          );
        })}
      </div>

      {/* Charts Row: Donut & Bar Chart */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Donut Chart: Comprehension Distribution */}
        <div className="murmur-surface rounded-2xl p-5 lg:col-span-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-base font-semibold text-white">
                Comprehension Distribution
              </h2>
              <p className="text-xs text-slate-400">Breakdown across all 4 signals</p>
            </div>
            <span className="font-mono text-xs text-slate-400">
              {metrics.totalResponses} total
            </span>
          </div>

          {metrics.totalResponses === 0 ? (
            <div className="flex h-64 items-center justify-center text-xs text-slate-500">
              Waiting for student feedback in this session...
            </div>
          ) : (
            <div className="mt-4 grid items-center gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              <div className="h-52 w-full">
                <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                  <PieChart>
                    <Pie
                      data={metrics.distributionData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={52}
                      outerRadius={78}
                      paddingAngle={3}
                      stroke="none"
                    >
                      {metrics.distributionData.map((entry) => (
                        <Cell key={entry.key} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip content={<ChartTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="space-y-2.5">
                {metrics.distributionData.map((item) => {
                  const pct =
                    metrics.totalResponses > 0
                      ? Math.round((item.value / metrics.totalResponses) * 100)
                      : 0;
                  return (
                    <div key={item.key} className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: item.color }}
                        />
                        <span className="text-slate-300">{item.name}</span>
                      </div>
                      <span className="font-mono tabular-nums text-slate-200">
                        {item.value} <span className="text-slate-500">({pct}%)</span>
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Bar Chart: Topic-Wise Understanding */}
        <div className="murmur-surface rounded-2xl p-5 lg:col-span-7">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-base font-semibold text-white">
                Topic-Wise Understanding
              </h2>
              <p className="text-xs text-slate-400">
                Compare “I understand” vs help-needed signals per lecture segment
              </p>
            </div>
          </div>

          {metrics.topicBreakdownData.length === 0 ? (
            <div className="flex h-64 items-center justify-center text-xs text-slate-500">
              No topics defined for this session yet.
            </div>
          ) : (
            <div className="mt-4 h-60 w-full">
              <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                <BarChart
                  data={metrics.topicBreakdownData}
                  margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" vertical={false} />
                  <XAxis
                    dataKey="shortTopic"
                    tick={{ fill: '#94A3B8', fontSize: 11 }}
                    axisLine={{ stroke: 'rgba(148,163,184,0.2)' }}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fill: '#94A3B8', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip content={<ChartTooltip />} />
                  <Bar
                    dataKey="understand"
                    name="Understood"
                    fill="#10B981"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={36}
                  />
                  <Bar
                    dataKey="needsHelp"
                    name="Needs Clarity / Example"
                    fill="#6366F1"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={36}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Recent Anonymous Feedback Feed */}
      <div className="murmur-surface rounded-2xl p-5">
        <div className="flex items-center justify-between border-b border-slate-800/80 pb-3.5">
          <div>
            <h2 className="font-display text-base font-semibold text-white">
              Recent Anonymous Feedback Feed
            </h2>
            <p className="text-xs text-slate-400">
              Latest student signals and optional comments for {activeTeacherSession.courseCode}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setTeacherTab('feedback')}
            className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-300 hover:text-indigo-200 cursor-pointer"
          >
            View all
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {recentFeed.length === 0 ? (
          <div className="py-10 text-center text-xs text-slate-500">
            No responses yet. Share code <code className="font-mono text-indigo-300">{activeTeacherSession.code}</code> in the Student Portal to test live updates.
          </div>
        ) : (
          <div className="mt-4 divide-y divide-slate-800/70">
            {recentFeed.map((item) => {
              const meta = FEEDBACK_TYPES[item.type];
              return (
                <div
                  key={item.id}
                  className="flex flex-col justify-between gap-3 py-3.5 first:pt-0 last:pb-0 sm:flex-row sm:items-center"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${meta.badgeClass}`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`} />
                        {meta.label}
                      </span>
                      <span className="text-xs font-medium text-slate-300">{item.topic}</span>
                      <span className="font-mono text-[11px] text-slate-500">
                        {new Date(item.createdAt).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                      {!item.isDemo && (
                        <Badge variant="indigo">New from Portal</Badge>
                      )}
                    </div>
                    {item.comment ? (
                      <p className="text-sm text-slate-200">“{item.comment}”</p>
                    ) : (
                      <p className="text-xs italic text-slate-500">
                        Quick tap signal (no written note)
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleResolveFeedback(item.id)}
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                      item.resolved
                        ? 'border-emerald-500/30 bg-emerald-500/12 text-emerald-300'
                        : 'border-slate-700/80 bg-slate-900/60 text-slate-400 hover:text-white'
                    }`}
                  >
                    <Check className="h-3.5 w-3.5" />
                    {item.resolved ? 'Addressed' : 'Mark addressed'}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

