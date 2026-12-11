import { useState } from 'react';
import {
  Copy,
  Check,
  Pause,
  Play,
  Plus,
  Radio,
  GraduationCap,
} from 'lucide-react';
import { useMurmur } from '../../context/MurmurContext';
import { FEEDBACK_ORDER, FEEDBACK_TYPES } from '../../data/demoData';
import Badge from '../common/Badge';

export default function LiveSessionView() {
  const {
    activeTeacherSession,
    setSessionTopic,
    addTopicToSession,
    toggleSessionStatus,
    getSessionMetrics,
    setCurrentView,
    joinSessionByCode,
    addToast,
  } = useMurmur();

  const [copied, setCopied] = useState(false);
  const [newTopic, setNewTopic] = useState('');

  if (!activeTeacherSession) return null;

  const metrics = getSessionMetrics(activeTeacherSession.id);

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(activeTeacherSession.code);
      setCopied(true);
      addToast(`Copied session code ${activeTeacherSession.code}`, 'success');
      setTimeout(() => setCopied(false), 1800);
    } catch {
      addToast(`Session code: ${activeTeacherSession.code}`, 'info');
    }
  };

  const handleAddTopic = (e) => {
    e.preventDefault();
    if (!newTopic.trim()) return;
    addTopicToSession(activeTeacherSession.id, newTopic);
    setNewTopic('');
  };

  const handlePreviewAsStudent = async () => {
    if (!activeTeacherSession.isActive) {
      addToast('Resume the session first so students can join.', 'warning');
      return;
    }
    await joinSessionByCode(activeTeacherSession.code);
    setCurrentView('student');
  };

  return (
    <div className="space-y-6">
      {/* Session Share & Control Header */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="murmur-surface-elevated rounded-2xl p-6 lg:col-span-7 flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <Badge
                variant={activeTeacherSession.isActive ? 'emerald' : 'amber'}
                dot
                pulse={activeTeacherSession.isActive}
              >
                {activeTeacherSession.isActive ? 'Accepting Student Feedback' : 'Session Paused'}
              </Badge>
              <span className="text-xs text-slate-400">
                Started {activeTeacherSession.startedAt} · {activeTeacherSession.room}
              </span>
            </div>

            <h2 className="mt-4 font-display text-2xl font-bold text-white">
              {activeTeacherSession.courseCode} — {activeTeacherSession.title}
            </h2>
            <p className="mt-1 text-sm text-slate-400">{activeTeacherSession.subtitle}</p>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-slate-800/80 pt-5">
            <button
              type="button"
              onClick={() => toggleSessionStatus(activeTeacherSession.id)}
              className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-semibold transition-all cursor-pointer ${
                activeTeacherSession.isActive
                  ? 'border-amber-500/35 bg-amber-500/12 text-amber-200 hover:bg-amber-500/20'
                  : 'border-emerald-500/35 bg-emerald-500/12 text-emerald-200 hover:bg-emerald-500/20'
              }`}
            >
              {activeTeacherSession.isActive ? (
                <>
                  <Pause className="h-3.5 w-3.5" />
                  Pause Feedback
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" />
                  Resume Feedback
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handlePreviewAsStudent}
              className="inline-flex items-center gap-2 rounded-xl border border-indigo-400/30 bg-indigo-500/15 px-4 py-2.5 text-xs font-semibold text-indigo-200 hover:bg-indigo-500/25 transition-colors cursor-pointer"
            >
              <GraduationCap className="h-3.5 w-3.5" />
              Test as Student ({activeTeacherSession.code})
            </button>
          </div>
        </div>

        {/* Shareable Session Code Card */}
        <div className="murmur-surface rounded-2xl p-6 lg:col-span-5 flex flex-col justify-between text-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-indigo-300">
              Classroom Join Code
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Project this code on your lecture slide
            </p>
          </div>

          <div className="my-5 rounded-2xl border border-indigo-500/30 bg-[#070B19]/90 py-5 px-4">
            <span className="font-mono text-4xl font-bold tracking-[0.2em] text-white sm:text-5xl">
              {activeTeacherSession.code}
            </span>
          </div>

          <button
            type="button"
            onClick={handleCopyCode}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-indigo-500 transition-colors cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5" />
                Copied to clipboard
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Copy Join Code
              </>
            )}
          </button>
        </div>
      </div>

      {/* Live Lecture Topic Switcher + Live Signal Gauges */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="murmur-surface rounded-2xl p-6 lg:col-span-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-display text-base font-semibold text-white">
                Active Lecture Topic
              </h3>
              <p className="text-xs text-slate-400">
                Switching the topic updates the Student Portal immediately.
              </p>
            </div>
            <Radio className="h-4 w-4 text-indigo-400" />
          </div>

          <div className="space-y-2">
            {activeTeacherSession.topics.map((topic) => {
              const isCurrent = activeTeacherSession.currentTopic === topic;
              return (
                <button
                  key={topic}
                  type="button"
                  onClick={() => setSessionTopic(activeTeacherSession.id, topic)}
                  className={`flex w-full items-center justify-between rounded-xl border px-4 py-3 text-left text-sm transition-all cursor-pointer ${
                    isCurrent
                      ? 'border-indigo-400/50 bg-indigo-500/15 text-white font-semibold'
                      : 'border-slate-800 bg-slate-900/60 text-slate-300 hover:border-slate-700 hover:text-white'
                  }`}
                >
                  <span>{topic}</span>
                  {isCurrent && <Badge variant="indigo">Active Now</Badge>}
                </button>
              );
            })}
          </div>

          <form onSubmit={handleAddTopic} className="flex gap-2 pt-2">
            <input
              type="text"
              value={newTopic}
              onChange={(e) => setNewTopic(e.target.value)}
              placeholder="Add a new lecture segment..."
              className="flex-1 rounded-xl border border-slate-700/80 bg-slate-950/65 px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-700 transition-colors cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              Add
            </button>
          </form>
        </div>

        {/* Live Signal Meter */}
        <div className="murmur-surface rounded-2xl p-6 lg:col-span-6 space-y-5">
          <div>
            <h3 className="font-display text-base font-semibold text-white">
              Live Signal Meter
            </h3>
            <p className="text-xs text-slate-400">
              Current response mix across {metrics.totalResponses} student submissions
            </p>
          </div>

          <div className="space-y-4">
            {FEEDBACK_ORDER.map((key) => {
              const meta = FEEDBACK_TYPES[key];
              const count = metrics.counts[key] || 0;
              const pct =
                metrics.totalResponses > 0
                  ? Math.round((count / metrics.totalResponses) * 100)
                  : 0;

              return (
                <div key={key} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-200">{meta.label}</span>
                    <span className="font-mono tabular-nums text-slate-300">
                      {count} responses · {pct}%
                    </span>
                  </div>
                  <div className="h-3 w-full overflow-hidden rounded-full bg-slate-900">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${Math.max(count > 0 ? 6 : 0, pct)}%`,
                        backgroundColor: meta.color,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

