import { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  HelpCircle,
  RotateCcw,
  Lightbulb,
  Send,
  ShieldCheck,
  Loader2,
  LogOut,
  MapPin,
  User,
  Presentation,
  Sparkles,
  AlertCircle,
} from 'lucide-react';
import { useMurmur } from '../../context/MurmurContext';
import { FEEDBACK_ORDER, FEEDBACK_TYPES } from '../../data/demoData';
import Logo from '../common/Logo';
import Badge from '../common/Badge';

const ICON_MAP = {
  understand: CheckCircle2,
  confused: HelpCircle,
  explain_again: RotateCcw,
  example: Lightbulb,
};

export default function StudentPortal() {
  const {
    sessions,
    joinedStudentSession,
    joinSessionByCode,
    leaveStudentSession,
    submitFeedback,
    setCurrentView,
    settings,
    addToast,
  } = useMurmur();

  const [codeInput, setCodeInput] = useState('');
  const [joinLoading, setJoinLoading] = useState(false);
  const [joinError, setJoinError] = useState('');

  const [selectedType, setSelectedType] = useState(null);
  const [comment, setComment] = useState('');
  const [submitLoading, setSubmitLoading] = useState(false);
  const [confirmation, setConfirmation] = useState(null);
  const [mySentHistory, setMySentHistory] = useState([]);

  const activeDemoSessions = sessions.filter((s) => s.isActive);

  const handleJoin = async (e, overrideCode) => {
    if (e) e.preventDefault();
    const targetCode = overrideCode !== undefined ? overrideCode : codeInput;
    setJoinError('');
    setJoinLoading(true);

    // Brief tactile delay for clear loading feedback
    await new Promise((r) => setTimeout(r, 260));
    const res = await joinSessionByCode(targetCode);
    setJoinLoading(false);

    if (!res.ok) {
      setJoinError(res.error);
      return;
    }

    setCodeInput(res.session.code);
    setConfirmation(null);
    setSelectedType(null);
    setComment('');
    addToast(`Joined ${res.session.courseCode} (${res.session.code}) anonymously.`, 'success');
  };

  const handleSubmitFeedback = async (e) => {
    e.preventDefault();
    if (!selectedType || !joinedStudentSession) return;

    setSubmitLoading(true);
    await new Promise((r) => setTimeout(r, 240));
    const res = await submitFeedback({
      sessionId: joinedStudentSession.id,
      type: selectedType,
      comment,
      topic: joinedStudentSession.currentTopic,
    });
    setSubmitLoading(false);

    if (!res.ok) {
      addToast(res.error || 'Could not submit feedback.', 'warning');
      return;
    }

    const meta = FEEDBACK_TYPES[selectedType];
    setConfirmation({
      label: meta.label,
      topic: joinedStudentSession.currentTopic,
      comment: comment.trim(),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    });
    setMySentHistory((prev) => [res.entry, ...prev].slice(0, 4));
    setSelectedType(null);
    setComment('');
    addToast('Anonymous feedback delivered to your lecturer.', 'success');
  };

  return (
    <div className="min-h-screen bg-[#070B19] text-slate-100 flex flex-col">
      {/* Compact mobile-friendly top bar */}
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#070B19]/90 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-3xl items-center justify-between px-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setCurrentView('landing')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900/70 px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:border-slate-700 hover:text-white transition-colors cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Home</span>
            </button>
            <Logo size="sm" />
          </div>

          <div className="flex items-center gap-2">
            <Badge variant="emerald" dot>
              Anonymous
            </Badge>
            <button
              type="button"
              onClick={() => setCurrentView('teacher')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-500/30 bg-indigo-500/10 px-2.5 py-1.5 text-xs font-medium text-indigo-300 hover:bg-indigo-500/20 transition-colors cursor-pointer"
              title="Open Teacher Dashboard to see your feedback arrive"
            >
              <Presentation className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Teacher View</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-center px-4 py-8 sm:py-12">
        {!joinedStudentSession ? (
          /* JOIN CLASSROOM SCREEN */
          <div className="murmur-surface-elevated rounded-2xl p-6 sm:p-8 animate-fade-up">
            <div className="flex items-center justify-between gap-2">
              <Badge variant="indigo" dot pulse>
                Student Portal
              </Badge>
              <span className="text-[11px] text-slate-400">No login needed</span>
            </div>

            <h1 className="mt-4 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Join your lecture
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-400">
              Enter the classroom session code shown by your lecturer to share anonymous,
              real-time comprehension feedback.
            </p>

            <form onSubmit={handleJoin} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="session-code-input"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300"
                >
                  Session Code
                </label>
                <input
                  id="session-code-input"
                  type="text"
                  autoComplete="off"
                  value={codeInput}
                  onChange={(e) => {
                    setCodeInput(e.target.value.toUpperCase());
                    if (joinError) setJoinError('');
                  }}
                  placeholder="Enter code (e.g. CS301)"
                  className="w-full rounded-xl border border-slate-700/80 bg-slate-950/75 px-4 py-3.5 font-mono text-lg font-semibold uppercase tracking-widest text-white placeholder-slate-600 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/25"
                />
              </div>

              {joinError && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200"
                >
                  <AlertCircle className="h-4 w-4 shrink-0 text-rose-400 mt-0.5" />
                  <span>{joinError}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={joinLoading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-3.5 text-sm font-semibold text-white shadow-lg shadow-indigo-950/60 hover:from-indigo-500 hover:to-violet-500 disabled:opacity-60 transition-all cursor-pointer"
              >
                {joinLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Validating session...
                  </>
                ) : (
                  'Enter Classroom'
                )}
              </button>
            </form>

            {/* Quick-join Demo Sessions */}
            <div className="mt-7 border-t border-slate-800/80 pt-5">
              <p className="text-xs font-medium text-slate-400">
                Active demo classrooms (tap to join):
              </p>
              {activeDemoSessions.length === 0 ? (
                <p className="mt-2 text-xs text-slate-500">
                  All demo sessions are currently paused. Resume or create one in the Teacher
                  Dashboard.
                </p>
              ) : (
                <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
                  {activeDemoSessions.map((sess) => (
                    <button
                      key={sess.id}
                      type="button"
                      onClick={() => handleJoin(null, sess.code)}
                      className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/70 px-3.5 py-2.5 text-left hover:border-indigo-400/40 hover:bg-slate-800/70 transition-all cursor-pointer"
                    >
                      <div className="min-w-0 pr-2">
                        <p className="truncate text-xs font-semibold text-white">
                          {sess.courseCode}
                        </p>
                        <p className="truncate text-[11px] text-slate-400">{sess.title}</p>
                      </div>
                      <span className="shrink-0 rounded-lg bg-indigo-500/15 px-2 py-1 font-mono text-xs font-semibold text-indigo-300">
                        {sess.code}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : (
          /* ACTIVE LECTURE FEEDBACK SCREEN */
          <div className="space-y-5 animate-fade-up">
            {/* Active Lecture Info Card */}
            <div className="murmur-surface-elevated rounded-2xl p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={joinedStudentSession.isActive ? 'emerald' : 'amber'} dot pulse={joinedStudentSession.isActive}>
                      {joinedStudentSession.isActive ? 'Live Lecture' : 'Paused'}
                    </Badge>
                    <span className="rounded-md bg-slate-800/90 px-2 py-0.5 font-mono text-xs font-semibold text-indigo-300">
                      {joinedStudentSession.code}
                    </span>
                  </div>
                  <h1 className="mt-2.5 font-display text-xl font-bold text-white">
                    {joinedStudentSession.courseCode} — {joinedStudentSession.title}
                  </h1>
                  <p className="mt-0.5 text-xs text-slate-400">
                    {joinedStudentSession.subtitle}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={leaveStudentSession}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-900/70 px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:text-white transition-colors cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Leave
                </button>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-slate-800/80 pt-3.5 text-xs text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <User className="h-3.5 w-3.5 text-slate-500" />
                  {joinedStudentSession.lecturer}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-slate-500" />
                  {joinedStudentSession.room}
                </span>
              </div>

              <div className="mt-3.5 rounded-xl border border-indigo-500/25 bg-indigo-500/10 px-3.5 py-2.5">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-indigo-300">
                  Current Topic
                </p>
                <p className="mt-0.5 text-sm font-semibold text-white">
                  {joinedStudentSession.currentTopic}
                </p>
              </div>
            </div>

            {/* Confirmation Banner */}
            {confirmation && (
              <div
                role="status"
                className="rounded-2xl border border-emerald-500/35 bg-emerald-500/10 p-4 animate-fade-up"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-300">
                      <CheckCircle2 className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-emerald-200">
                        Feedback received — “{confirmation.label}”
                      </p>
                      <p className="mt-0.5 text-xs text-emerald-300/80">
                        Tagged under <span className="font-medium">{confirmation.topic}</span> at{' '}
                        {confirmation.time}. Your identity remains completely anonymous.
                      </p>
                      {confirmation.comment && (
                        <p className="mt-2 rounded-lg bg-slate-950/50 px-3 py-2 text-xs text-slate-200">
                          “{confirmation.comment}”
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Feedback Signal Selector */}
            <form
              onSubmit={handleSubmitFeedback}
              className="murmur-surface rounded-2xl p-5 sm:p-6 space-y-5"
            >
              <div>
                <h2 className="font-display text-base font-semibold text-white">
                  How are you feeling about this topic?
                </h2>
                <p className="mt-1 text-xs text-slate-400">
                  Tap one option below. You can send updates anytime as the lecture progresses.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {FEEDBACK_ORDER.map((key) => {
                  const opt = FEEDBACK_TYPES[key];
                  const Icon = ICON_MAP[key];
                  const isSelected = selectedType === key;

                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setSelectedType(key)}
                      className={`flex items-start gap-3.5 rounded-xl border p-4 text-left transition-all cursor-pointer ${
                        isSelected ? opt.activeClass : opt.bgClass
                      }`}
                    >
                      <Icon className="mt-0.5 h-5 w-5 shrink-0" />
                      <div>
                        <p className="text-sm font-semibold text-white">{opt.label}</p>
                        <p className="mt-1 text-xs leading-relaxed opacity-85">
                          {opt.description}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

              {settings.allowTextComments && (
                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <label
                      htmlFor="anonymous-note"
                      className="text-xs font-medium text-slate-300"
                    >
                      Optional anonymous note or question
                    </label>
                    <span className="text-[11px] text-slate-500">
                      {comment.length}/240
                    </span>
                  </div>
                  <textarea
                    id="anonymous-note"
                    rows={3}
                    maxLength={240}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="e.g., Could you walk through step 2 with concrete numbers?"
                    className="w-full resize-none rounded-xl border border-slate-700/80 bg-slate-950/65 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={!selectedType || submitLoading || !joinedStudentSession.isActive}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-3.5 text-sm font-semibold text-white shadow-lg shadow-indigo-950/60 hover:from-indigo-500 hover:to-violet-500 disabled:cursor-not-allowed disabled:opacity-45 transition-all cursor-pointer"
              >
                {submitLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Sending anonymously...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    Send Anonymous Feedback
                  </>
                )}
              </button>

              <div className="flex items-center justify-center gap-2 text-[11px] text-slate-400">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                <span>No names, emails, or student IDs are recorded.</span>
              </div>
            </form>

            {/* Student's own local sent signals */}
            {mySentHistory.length > 0 && (
              <div className="rounded-2xl border border-slate-800/80 bg-slate-900/40 p-4">
                <div className="flex items-center justify-between">
                  <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300">
                    <Sparkles className="h-3.5 w-3.5 text-indigo-400" />
                    Sent from this device
                  </p>
                  <button
                    type="button"
                    onClick={() => setCurrentView('teacher')}
                    className="text-xs font-medium text-indigo-300 hover:text-indigo-200 cursor-pointer"
                  >
                    See update on Teacher Dashboard →
                  </button>
                </div>
                <div className="mt-2.5 space-y-2">
                  {mySentHistory.map((item) => {
                    const meta = FEEDBACK_TYPES[item.type];
                    return (
                      <div
                        key={item.id}
                        className="flex items-center justify-between rounded-xl border border-slate-800/80 bg-slate-950/50 px-3 py-2 text-xs"
                      >
                        <div className="min-w-0 pr-3">
                          <span className="font-medium text-white">{meta.label}</span>
                          <span className="ml-2 text-slate-400">· {item.topic}</span>
                        </div>
                        <span className="shrink-0 font-mono text-[11px] text-slate-500">
                          {new Date(item.createdAt).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

