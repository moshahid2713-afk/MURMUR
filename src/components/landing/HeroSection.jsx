import {
  ArrowRight,
  GraduationCap,
  Presentation,
  Radio,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
  HelpCircle,
  RotateCcw,
  Lightbulb,
} from 'lucide-react';
import { useMurmur } from '../../context/MurmurContext';
import Badge from '../common/Badge';

export default function HeroSection() {
  const { setCurrentView, activeTeacherSession, getSessionMetrics } = useMurmur();

  const metrics = activeTeacherSession
    ? getSessionMetrics(activeTeacherSession.id)
    : null;

  const previewSignals = [
    {
      label: 'I understand.',
      count: metrics?.counts.understand ?? 8,
      pct: metrics?.understandingPct ?? 57,
      color: 'bg-emerald-500',
      text: 'text-emerald-300',
      icon: CheckCircle2,
    },
    {
      label: "I'm confused.",
      count: metrics?.counts.confused ?? 2,
      pct: metrics ? Math.round((metrics.counts.confused / Math.max(1, metrics.totalResponses)) * 100) : 14,
      color: 'bg-amber-500',
      text: 'text-amber-300',
      icon: HelpCircle,
    },
    {
      label: 'Explain again.',
      count: metrics?.counts.explain_again ?? 2,
      pct: metrics ? Math.round((metrics.counts.explain_again / Math.max(1, metrics.totalResponses)) * 100) : 14,
      color: 'bg-rose-500',
      text: 'text-rose-300',
      icon: RotateCcw,
    },
    {
      label: 'Give example.',
      count: metrics?.counts.example ?? 2,
      pct: metrics?.examplePct ?? 15,
      color: 'bg-sky-400',
      text: 'text-sky-300',
      icon: Lightbulb,
    },
  ];

  const latestNotes = (metrics?.sessionResponses || [])
    .filter((r) => r.comment)
    .slice(0, 2);

  return (
    <section className="relative overflow-hidden pt-14 pb-20 sm:pt-20 sm:pb-28">
      {/* Subtle architectural grid & indigo glow */}
      <div className="pointer-events-none absolute inset-0 murmur-grid-bg opacity-60" />
      <div className="pointer-events-none absolute -top-32 left-1/2 h-[420px] w-[760px] -translate-x-1/2 rounded-full bg-indigo-600/15 blur-[120px]" />
      <div className="pointer-events-none absolute top-40 right-0 h-[300px] w-[380px] rounded-full bg-violet-600/10 blur-[120px]" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-indigo-400/25 bg-indigo-500/10 px-3.5 py-1.5 text-xs font-medium text-indigo-200">
            <Sparkles className="h-3.5 w-3.5 text-indigo-400" />
            <span>MURMUR — The Classroom That Hears Everyone</span>
          </div>

          <h1 className="font-display text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-[3.4rem] lg:leading-[1.1]">
            Know when every student is with you —{' '}
            <span className="bg-gradient-to-r from-indigo-300 via-violet-300 to-indigo-200 bg-clip-text text-transparent">
              before the lecture moves on.
            </span>
          </h1>

          <p className="mt-5 text-base leading-relaxed text-slate-300 sm:text-lg">
            Every voice matters. Every question counts. Give college students a frictionless,
            anonymous way to signal comprehension in real time while lecturers gain calm,
            topic-level clarity.
          </p>

          {/* Primary CTAs */}
          <div className="mt-8 flex flex-col items-center justify-center gap-3.5 sm:flex-row">
            <button
              type="button"
              onClick={() => setCurrentView('student')}
              className="group inline-flex w-full sm:w-auto items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-6 py-3.5 text-sm font-semibold text-white shadow-xl shadow-indigo-950/60 hover:from-indigo-500 hover:to-violet-500 transition-all cursor-pointer"
            >
              <GraduationCap className="h-4 w-4" />
              Join as Student
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </button>

            <button
              type="button"
              onClick={() => setCurrentView('teacher')}
              className="inline-flex w-full sm:w-auto items-center justify-center gap-2.5 rounded-xl border border-slate-700/80 bg-slate-900/75 px-6 py-3.5 text-sm font-semibold text-slate-100 hover:border-indigo-400/50 hover:bg-slate-800/80 transition-all cursor-pointer"
            >
              <Presentation className="h-4 w-4 text-indigo-400" />
              Enter Teacher Dashboard
            </button>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
              100% Anonymous for students
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Radio className="h-3.5 w-3.5 text-indigo-400" />
              Demo code ready: <code className="font-mono text-indigo-300">CS301</code>
            </span>
          </div>
        </div>

        {/* Interactive Product Dashboard Preview */}
        <div className="mt-14 mx-auto max-w-5xl">
          <div className="murmur-surface-elevated rounded-2xl p-3 sm:p-5">
            {/* Window Chrome */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-3.5 px-1">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-slate-700" />
                  <span className="h-2.5 w-2.5 rounded-full bg-slate-700" />
                  <span className="h-2.5 w-2.5 rounded-full bg-slate-700" />
                </div>
                <span className="text-xs font-medium text-slate-300">
                  {activeTeacherSession
                    ? `${activeTeacherSession.courseCode} · ${activeTeacherSession.title}`
                    : 'CS 301 · Algorithms & Complexity'}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <Badge variant="emerald" dot pulse>
                  Live Demo Preview
                </Badge>
                <span className="rounded-lg border border-slate-700/80 bg-slate-950/70 px-2.5 py-1 font-mono text-[11px] text-indigo-300">
                  Code: {activeTeacherSession?.code || 'CS301'}
                </span>
              </div>
            </div>

            {/* Preview Body */}
            <div className="mt-4 grid gap-4 lg:grid-cols-12">
              {/* Left 7 cols: Live Comprehension Breakdown */}
              <div className="lg:col-span-7 rounded-xl border border-slate-800/80 bg-[#0B1120]/90 p-4 sm:p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-indigo-300">
                      Current Topic
                    </p>
                    <h3 className="mt-0.5 font-display text-base font-semibold text-white">
                      {activeTeacherSession?.currentTopic || 'Recurrence Relations'}
                    </h3>
                  </div>
                  <div className="text-right">
                    <p className="font-mono text-2xl font-bold tabular-nums text-white">
                      {metrics?.understandingPct ?? 57}%
                    </p>
                    <p className="text-[11px] text-slate-400">Comprehension</p>
                  </div>
                </div>

                <div className="mt-5 space-y-3">
                  {previewSignals.map((item) => {
                    const Icon = item.icon;
                    return (
                      <div key={item.label} className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="inline-flex items-center gap-2 font-medium text-slate-200">
                            <Icon className={`h-3.5 w-3.5 ${item.text}`} />
                            {item.label}
                          </span>
                          <span className="font-mono tabular-nums text-slate-400">
                            {item.count} ({item.pct}%)
                          </span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800/90">
                          <div
                            className={`h-full rounded-full ${item.color} transition-all duration-500`}
                            style={{ width: `${Math.max(4, item.pct)}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Right 5 cols: Anonymous Student Questions & Action */}
              <div className="lg:col-span-5 flex flex-col justify-between rounded-xl border border-slate-800/80 bg-[#0B1120]/90 p-4 sm:p-5">
                <div>
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold text-slate-200">
                      Recent Anonymous Notes
                    </p>
                    <span className="text-[11px] text-slate-400">
                      {metrics?.totalResponses ?? 14} responses
                    </span>
                  </div>

                  <div className="mt-3.5 space-y-2.5">
                    {latestNotes.map((note) => (
                      <div
                        key={note.id}
                        className="rounded-xl border border-slate-800 bg-slate-900/75 p-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-medium text-indigo-300">
                            {note.topic}
                          </span>
                          <span className="text-[10px] text-slate-500">Anonymous</span>
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-slate-300 line-clamp-2">
                          “{note.comment}”
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between rounded-xl border border-indigo-500/20 bg-indigo-500/10 px-3.5 py-2.5">
                  <span className="text-xs text-indigo-200">
                    Try sending a signal as a student
                  </span>
                  <button
                    type="button"
                    onClick={() => setCurrentView('student')}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-white hover:text-indigo-200 cursor-pointer"
                  >
                    Open Portal <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

