import { useMurmur } from '../../context/MurmurContext';
import Logo from '../common/Logo';

export default function Footer() {
  const { setCurrentView, setAuthModalOpen } = useMurmur();

  return (
    <footer className="border-t border-slate-800/80 bg-[#050814] py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-12">
          <div className="md:col-span-5">
            <Logo size="md" showTagline />
            <p className="mt-3 max-w-sm text-xs leading-relaxed text-slate-400">
              Every voice matters. Every question counts. An anonymous lecture comprehension
              platform built for modern college classrooms.
            </p>
          </div>

          <div className="md:col-span-3 space-y-2.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-300">
              Workspaces
            </p>
            <ul className="space-y-2 text-xs text-slate-400">
              <li>
                <button
                  type="button"
                  onClick={() => setCurrentView('student')}
                  className="hover:text-indigo-300 transition-colors cursor-pointer"
                >
                  Student Feedback Portal
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setCurrentView('teacher')}
                  className="hover:text-indigo-300 transition-colors cursor-pointer"
                >
                  Teacher Dashboard
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setAuthModalOpen(true)}
                  className="hover:text-indigo-300 transition-colors cursor-pointer"
                >
                  Demo Login
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-2.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-300">
              Architecture Status
            </p>
            <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-3.5 text-xs text-slate-400 leading-relaxed">
              <span className="font-semibold text-indigo-300">Phase 1 Frontend Build:</span>{' '}
              Running with shared local &amp; cross-tab state and sample lecture demo data.
              Supabase Realtime integration is scaffolded for Phase 2.
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-slate-800/70 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>© {new Date().getFullYear()} MURMUR. Built for inclusive college lectures.</p>
          <p>Demo codes: CS301 · BIO210</p>
        </div>
      </div>
    </footer>
  );
}

