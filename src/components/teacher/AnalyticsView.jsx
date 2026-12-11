import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
} from 'recharts';
import { TrendingUp, Layers, Sparkles } from 'lucide-react';
import { useMurmur } from '../../context/MurmurContext';

function AnalyticsTooltip({ active, payload, label }) {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div className="rounded-xl border border-slate-700/80 bg-[#0B1120]/95 px-3 py-2 text-xs shadow-xl">
      {label && <p className="mb-1 font-semibold text-white">{label}</p>}
      {payload.map((entry) => (
        <div key={entry.name} className="flex items-center justify-between gap-4 py-0.5">
          <span className="text-slate-300">{entry.name}:</span>
          <span className="font-mono font-semibold text-white">
            {entry.name.includes('%') || entry.dataKey === 'clarity' || entry.dataKey === 'understandingScore'
              ? `${entry.value}%`
              : entry.value}
          </span>
        </div>
      ))}
    </div>
  );
}

export default function AnalyticsView() {
  const { activeTeacherSession, getSessionMetrics } = useMurmur();

  if (!activeTeacherSession) return null;

  const metrics = getSessionMetrics(activeTeacherSession.id);

  const hardestTopic = [...metrics.topicBreakdownData].sort(
    (a, b) => a.understandingScore - b.understandingScore
  )[0];

  const clearestTopic = [...metrics.topicBreakdownData].sort(
    (a, b) => b.understandingScore - a.understandingScore
  )[0];

  return (
    <div className="space-y-6">
      {/* Insights Summary Row */}
      <div className="grid gap-4 md:grid-cols-3">
        <div className="murmur-surface rounded-2xl p-5">
          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-300">
            <TrendingUp className="h-4 w-4" />
            Highest Clarity Topic
          </div>
          <p className="mt-2.5 font-display text-lg font-bold text-white">
            {clearestTopic ? clearestTopic.topic : '—'}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            {clearestTopic
              ? `${clearestTopic.understandingScore}% understanding across ${clearestTopic.total} responses`
              : 'Waiting for topic responses'}
          </p>
        </div>

        <div className="murmur-surface rounded-2xl p-5">
          <div className="flex items-center gap-2 text-xs font-semibold text-amber-300">
            <Layers className="h-4 w-4" />
            Needs Most Reinforcement
          </div>
          <p className="mt-2.5 font-display text-lg font-bold text-white">
            {hardestTopic ? hardestTopic.topic : '—'}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            {hardestTopic
              ? `${hardestTopic.needsHelp} confusion / example requests logged`
              : 'Waiting for topic responses'}
          </p>
        </div>

        <div className="murmur-surface rounded-2xl p-5">
          <div className="flex items-center gap-2 text-xs font-semibold text-indigo-300">
            <Sparkles className="h-4 w-4" />
            Example Demand Ratio
          </div>
          <p className="mt-2.5 font-mono text-2xl font-bold tabular-nums text-white">
            {metrics.examplePct}%
          </p>
          <p className="mt-1 text-xs text-slate-400">
            {metrics.counts.example} students asked for a concrete walkthrough
          </p>
        </div>
      </div>

      {/* Comprehension Trend Over Lecture Time */}
      <div className="murmur-surface rounded-2xl p-5 sm:p-6">
        <div className="mb-4">
          <h2 className="font-display text-base font-semibold text-white">
            Comprehension Clarity Trajectory
          </h2>
          <p className="text-xs text-slate-400">
            Understanding percentage across sequential lecture intervals (Demo + Session updates)
          </p>
        </div>

        {metrics.timelineData.length === 0 ? (
          <div className="flex h-64 items-center justify-center text-xs text-slate-500">
            No timeline data yet for this session.
          </div>
        ) : (
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <AreaChart
                data={metrics.timelineData}
                margin={{ top: 10, right: 16, left: -16, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="clarityGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366F1" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#6366F1" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" vertical={false} />
                <XAxis
                  dataKey="window"
                  tick={{ fill: '#94A3B8', fontSize: 11 }}
                  axisLine={{ stroke: 'rgba(148,163,184,0.2)' }}
                  tickLine={false}
                />
                <YAxis
                  domain={[0, 100]}
                  tick={{ fill: '#94A3B8', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<AnalyticsTooltip />} />
                <Area
                  type="monotone"
                  dataKey="clarity"
                  name="Understanding %"
                  stroke="#818CF8"
                  strokeWidth={2.5}
                  fill="url(#clarityGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Topic Understanding Percentage Bar Chart */}
      <div className="murmur-surface rounded-2xl p-5 sm:p-6">
        <div className="mb-4">
          <h2 className="font-display text-base font-semibold text-white">
            Topic Comprehension Score (%)
          </h2>
          <p className="text-xs text-slate-400">
            Percentage of “I understand” signals within each lecture segment
          </p>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%" minWidth={0}>
            <BarChart
              data={metrics.topicBreakdownData}
              margin={{ top: 10, right: 16, left: -16, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" vertical={false} />
              <XAxis
                dataKey="shortTopic"
                tick={{ fill: '#94A3B8', fontSize: 11 }}
                axisLine={{ stroke: 'rgba(148,163,184,0.2)' }}
                tickLine={false}
              />
              <YAxis
                domain={[0, 100]}
                tick={{ fill: '#94A3B8', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip content={<AnalyticsTooltip />} />
              <Bar
                dataKey="understandingScore"
                name="Understanding %"
                fill="#8B5CF6"
                radius={[8, 8, 0, 0]}
                maxBarSize={48}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

