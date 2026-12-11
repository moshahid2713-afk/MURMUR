import { useState } from 'react';
import {
  LayoutDashboard,
  Radio,
  MessageSquareText,
  BarChart3,
  Settings,
  Plus,
  ArrowLeft,
  GraduationCap,
  Menu,
  X,
  LogOut,
  AlertCircle,
  Loader2,
  RefreshCw,
} from 'lucide-react';
import { useMurmur } from '../../context/MurmurContext';
import Logo from '../common/Logo';
import Badge from '../common/Badge';
import OverviewView from './OverviewView';
import LiveSessionView from './LiveSessionView';
import FeedbackView from './FeedbackView';
import AnalyticsView from './AnalyticsView';
import SettingsView from './SettingsView';
import CreateSessionModal from './CreateSessionModal';

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'live', label: 'Live Session', icon: Radio },
  { id: 'feedback', label: 'Feedback', icon: MessageSquareText },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export default function TeacherDashboard() {
  const {
    sessions,
    sessionsLoading,
    sessionsError,
    refreshTeacherSessions,
    activeTeacherSessionId,
    setActiveTeacherSessionId,
    activeTeacherSession,
    teacherTab,
    setTeacherTab,
    setCurrentView,
    loggedInEducator,
    signOutTeacher,
  } = useMurmur();

  const [createOpen, setCreateOpen] = useState(false);
  const [sidebarMobileOpen, setSidebarMobileOpen] = useState(false);

  const renderTabContent = () => {
    switch (teacherTab) {
      case 'live':
        return <LiveSessionView />;
      case 'feedback':
        return <FeedbackView />;
      case 'analytics':
        return <AnalyticsView />;
      case 'settings':
        return <SettingsView />;
      case 'overview':
      default:
        return <OverviewView />;
    }
  };

  const activeNavTitle =
    NAV_ITEMS.find((item) => item.id === teacherTab)?.label || 'Overview';

  const SidebarContent = (
    <div className="flex h-full flex-col justify-between p-4">
      <div className="space-y-6">
        <div className="flex items-center justify-between px-1">
          <Logo size="sm" onClick={() => setCurrentView('landing')} />
          <button
            type="button"
            onClick={() => setSidebarMobileOpen(false)}
            aria-label="Close sidebar"
            className="lg:hidden rounded-lg p-1 text-slate-400 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-3.5 py-2.5 text-xs font-semibold text-white shadow-lg shadow-indigo-950/60 hover:from-indigo-500 hover:to-violet-500 transition-all cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Create Session
        </button>

        {/* Session Switcher */}
        <div className="space-y-1.5">
          <label
            htmlFor="teacher-session-select"
            className="px-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500"
          >
            Active Classroom
          </label>
          <select
            id="teacher-session-select"
            value={activeTeacherSessionId}
            onChange={(e) => setActiveTeacherSessionId(e.target.value)}
            className="w-full rounded-xl border border-slate-800 bg-slate-950/80 px-3 py-2 text-xs font-medium text-slate-200 focus:border-indigo-500 focus:outline-none cursor-pointer"
          >
            {sessions.map((sess) => (
              <option key={sess.id} value={sess.id}>
                {sess.courseCode} ({sess.code})
              </option>
            ))}
          </select>
        </div>

        {/* Navigation Links */}
        <nav className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = teacherTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setTeacherTab(item.id);
                  setSidebarMobileOpen(false);
                }}
                className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all cursor-pointer ${
                  active
                    ? 'bg-indigo-500/15 text-white border border-indigo-400/25 shadow-sm'
                    : 'text-slate-400 border border-transparent hover:bg-white/5 hover:text-slate-200'
                }`}
              >
                <Icon className={`h-4 w-4 ${active ? 'text-indigo-400' : ''}`} />
                {item.label}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom educator & navigation actions */}
      <div className="space-y-3 border-t border-slate-800/80 pt-4">
        <div className="rounded-xl border border-slate-800/80 bg-slate-900/50 p-3">
          <p className="truncate text-xs font-semibold text-white">{loggedInEducator.name}</p>
          <p className="truncate text-[11px] text-slate-400">
            {loggedInEducator.email || loggedInEducator.department}
          </p>
          <button
            type="button"
            onClick={signOutTeacher}
            className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-950/70 px-2.5 py-1.5 text-[11px] font-medium text-slate-300 hover:border-rose-500/40 hover:text-rose-200 transition-colors cursor-pointer"
          >
            <LogOut className="h-3 w-3" />
            Sign Out
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setCurrentView('student')}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900/70 px-2.5 py-2 text-[11px] font-medium text-slate-300 hover:text-white transition-colors cursor-pointer"
          >
            <GraduationCap className="h-3.5 w-3.5 text-indigo-400" />
            Student
          </button>
          <button
            type="button"
            onClick={() => setCurrentView('landing')}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900/70 px-2.5 py-2 text-[11px] font-medium text-slate-300 hover:text-white transition-colors cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Home
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#070B19] text-slate-100 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 border-r border-slate-800/80 bg-[#090F22]">
        <div className="sticky top-0 h-screen overflow-y-auto">{SidebarContent}</div>
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarMobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/75 backdrop-blur-sm"
            onClick={() => setSidebarMobileOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] border-r border-slate-800 bg-[#090F22]">
            {SidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#070B19]/90 backdrop-blur-xl">
          <div className="flex h-16 items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setSidebarMobileOpen(true)}
                aria-label="Open dashboard menu"
                className="lg:hidden rounded-lg border border-slate-800 p-2 text-slate-300 hover:text-white"
              >
                <Menu className="h-4 w-4" />
              </button>
              <div className="min-w-0">
                <h1 className="truncate font-display text-lg font-bold text-white">
                  {activeNavTitle}
                </h1>
                {activeTeacherSession && (
                  <p className="truncate text-xs text-slate-400">
                    {activeTeacherSession.courseCode} · {activeTeacherSession.title}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <Badge
                variant={activeTeacherSession && !activeTeacherSession.isDemo ? 'emerald' : 'amber'}
                className="hidden sm:inline-flex"
              >
                {activeTeacherSession && !activeTeacherSession.isDemo
                  ? 'Supabase Sessions'
                  : 'Demo Data'}
              </Badge>
              {activeTeacherSession && (
                <span className="rounded-lg border border-indigo-500/30 bg-indigo-500/10 px-2.5 py-1 font-mono text-xs font-semibold text-indigo-300">
                  Code: {activeTeacherSession.code}
                </span>
              )}
              <button
                type="button"
                onClick={() => setCreateOpen(true)}
                className="hidden sm:inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-500 transition-colors cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                Create Session
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-6xl space-y-5">
            {sessionsError && (
              <div
                role="alert"
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-200"
              >
                <div className="flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
                  <span>Supabase session sync failed: {sessionsError}</span>
                </div>
                <button
                  type="button"
                  onClick={() => refreshTeacherSessions()}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-rose-400/30 bg-rose-500/15 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-500/25 cursor-pointer"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Retry
                </button>
              </div>
            )}

            {sessionsLoading && sessions.length === 0 ? (
              <div className="murmur-surface rounded-2xl p-10 flex flex-col items-center justify-center gap-3 text-slate-300">
                <Loader2 className="h-5 w-5 animate-spin text-indigo-400" />
                <p className="text-xs">Loading your lecture sessions from Supabase...</p>
              </div>
            ) : (
              renderTabContent()
            )}
          </div>
        </main>
      </div>

      <CreateSessionModal open={createOpen} onClose={() => setCreateOpen(false)} />
    </div>
  );
}

