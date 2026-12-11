import { useState } from 'react';
import {
  X,
  GraduationCap,
  Presentation,
  ArrowRight,
  ShieldCheck,
  Loader2,
  CheckCircle2,
} from 'lucide-react';
import { useMurmur } from '../../context/MurmurContext';
import Logo from './Logo';

export default function AuthModal() {
  const {
    authModalOpen,
    setAuthModalOpen,
    signInTeacher,
    signUpTeacher,
    setCurrentView,
    joinSessionByCode,
  } = useMurmur();

  const [mode, setMode] = useState('teacher'); // 'teacher' | 'student'
  const [teacherAction, setTeacherAction] = useState('signin'); // 'signin' | 'signup'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [department, setDepartment] = useState('');
  const [studentCode, setStudentCode] = useState('CS301');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [verificationNotice, setVerificationNotice] = useState('');

  if (!authModalOpen) return null;

  const resetMessages = () => {
    setError('');
    setVerificationNotice('');
  };

  const handleTeacherSubmit = async (e) => {
    e.preventDefault();
    resetMessages();

    if (!email.trim() || !password) {
      setError('Please enter both your email address and password.');
      return;
    }
    if (teacherAction === 'signup' && password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setSubmitting(true);
    const result =
      teacherAction === 'signin'
        ? await signInTeacher({ email, password })
        : await signUpTeacher({ email, password, fullName, department });
    setSubmitting(false);

    if (!result.ok) {
      setError(result.error || 'Authentication failed. Please try again.');
      return;
    }

    if (result.needsEmailVerification) {
      setVerificationNotice(
        `Account created for ${result.email}. Please check your inbox to verify your email before signing in.`
      );
      setTeacherAction('signin');
      setPassword('');
    }
  };

  const handleStudentSubmit = async (e) => {
    e.preventDefault();
    resetMessages();
    const result = await joinSessionByCode(studentCode);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setAuthModalOpen(false);
    setCurrentView('student');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="murmur-surface-elevated relative w-full max-w-md rounded-2xl p-6 animate-fade-up">
        <button
          type="button"
          onClick={() => setAuthModalOpen(false)}
          aria-label="Close sign in dialog"
          className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 hover:bg-white/5 hover:text-white transition-colors"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="mb-5">
          <Logo size="sm" />
          <h2 id="auth-modal-title" className="mt-4 font-display text-xl font-bold text-white">
            Access Classroom Workspace
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            {mode === 'teacher'
              ? 'Sign in or register as a lecturer to manage live sessions.'
              : 'Join an active classroom anonymously with a session code.'}
          </p>
        </div>

        <div className="mb-5 grid grid-cols-2 gap-1.5 rounded-xl bg-slate-950/70 p-1 border border-slate-800">
          <button
            type="button"
            onClick={() => {
              setMode('teacher');
              resetMessages();
            }}
            className={`flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-semibold transition-all cursor-pointer ${
              mode === 'teacher'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Presentation className="h-3.5 w-3.5" />
            Lecturer Auth
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('student');
              resetMessages();
            }}
            className={`flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-semibold transition-all cursor-pointer ${
              mode === 'student'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <GraduationCap className="h-3.5 w-3.5" />
            Student Quick Join
          </button>
        </div>

        {mode === 'teacher' ? (
          <form onSubmit={handleTeacherSubmit} className="space-y-3.5">
            <div className="flex items-center justify-between rounded-xl border border-slate-800/80 bg-slate-900/60 p-1">
              <button
                type="button"
                onClick={() => {
                  setTeacherAction('signin');
                  resetMessages();
                }}
                className={`flex-1 rounded-lg py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  teacherAction === 'signin'
                    ? 'bg-slate-800 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setTeacherAction('signup');
                  resetMessages();
                }}
                className={`flex-1 rounded-lg py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  teacherAction === 'signup'
                    ? 'bg-slate-800 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Create Account
              </button>
            </div>

            {teacherAction === 'signup' && (
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-300">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Prof. Elena Vance"
                    className="w-full rounded-xl border border-slate-700/70 bg-slate-950/60 px-3.5 py-2 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-300">
                    Department
                  </label>
                  <input
                    type="text"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    placeholder="Computer Science"
                    className="w-full rounded-xl border border-slate-700/70 bg-slate-950/60 px-3.5 py-2 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                University Email
              </label>
              <input
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="lecturer@university.edu"
                className="w-full rounded-xl border border-slate-700/70 bg-slate-950/60 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                Password
              </label>
              <input
                type="password"
                autoComplete={teacherAction === 'signin' ? 'current-password' : 'new-password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={teacherAction === 'signup' ? 'At least 6 characters' : '••••••••'}
                className="w-full rounded-xl border border-slate-700/70 bg-slate-950/60 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            {verificationNotice && (
              <div className="flex items-start gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-200">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400 mt-0.5" />
                <span>{verificationNotice}</span>
              </div>
            )}

            {error && (
              <p className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-950/60 hover:from-indigo-500 hover:to-violet-500 disabled:opacity-60 transition-all cursor-pointer"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  {teacherAction === 'signin' ? 'Signing in...' : 'Creating account...'}
                </>
              ) : (
                <>
                  {teacherAction === 'signin'
                    ? 'Sign In to Teacher Dashboard'
                    : 'Create Lecturer Account'}
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>
        ) : (
          <form onSubmit={handleStudentSubmit} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                Classroom Session Code
              </label>
              <input
                type="text"
                value={studentCode}
                onChange={(e) => setStudentCode(e.target.value.toUpperCase())}
                placeholder="CS301"
                className="w-full rounded-xl border border-slate-700/70 bg-slate-950/60 px-3.5 py-2.5 font-mono text-sm uppercase tracking-wider text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
              <p className="mt-1.5 text-xs text-slate-400">
                Active demo codes: <span className="font-mono text-indigo-300">CS301</span>,{' '}
                <span className="font-mono text-indigo-300">BIO210</span>
              </p>
            </div>

            {error && (
              <p className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-950/60 hover:from-indigo-500 hover:to-violet-500 transition-all cursor-pointer"
            >
              Join Anonymous Classroom
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        )}

        <div className="mt-5 flex items-center gap-2 rounded-xl border border-slate-800/80 bg-slate-900/50 px-3 py-2 text-[11px] text-slate-400">
          <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-400" />
          <span>Students never create accounts — feedback stays 100% anonymous.</span>
        </div>
      </div>
    </div>
  );
}
