import { useState } from 'react';
import { Menu, X, LogIn, ArrowUpRight } from 'lucide-react';
import { useMurmur } from '../../context/MurmurContext';
import Logo from '../common/Logo';

export default function Navbar() {
  const { setCurrentView, setAuthModalOpen, loggedInEducator } = useMurmur();
  const [mobileOpen, setMobileOpen] = useState(false);

  const scrollToSection = (sectionId) => {
    setMobileOpen(false);
    if (sectionId === 'top') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-800/70 bg-[#070B19]/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Logo size="md" onClick={() => scrollToSection('top')} />

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-300">
          <button
            type="button"
            onClick={() => scrollToSection('top')}
            className="hover:text-white transition-colors cursor-pointer"
          >
            Home
          </button>
          <button
            type="button"
            onClick={() => scrollToSection('features')}
            className="hover:text-white transition-colors cursor-pointer"
          >
            Features
          </button>
          <button
            type="button"
            onClick={() => scrollToSection('how-it-works')}
            className="hover:text-white transition-colors cursor-pointer"
          >
            How It Works
          </button>
        </nav>

        {/* Desktop Actions */}
        <div className="hidden md:flex items-center gap-3">
          <button
            type="button"
            onClick={() => setCurrentView('student')}
            className="rounded-xl border border-slate-700/80 bg-slate-900/70 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:border-indigo-400/50 hover:text-white transition-all cursor-pointer"
          >
            Student Join
          </button>
          <button
            type="button"
            onClick={() =>
              loggedInEducator.signedIn ? setCurrentView('teacher') : setAuthModalOpen(true)
            }
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-md shadow-indigo-950/70 hover:bg-indigo-500 transition-all cursor-pointer"
          >
            {loggedInEducator.signedIn ? (
              <>
                Dashboard
                <ArrowUpRight className="h-3.5 w-3.5" />
              </>
            ) : (
              <>
                <LogIn className="h-3.5 w-3.5" />
                Login
              </>
            )}
          </button>
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="md:hidden rounded-lg border border-slate-800 p-2 text-slate-300 hover:bg-slate-800/60 hover:text-white"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <div className="md:hidden border-t border-slate-800/80 bg-[#0B1120] px-4 py-4 space-y-3 animate-fade-up">
          <div className="flex flex-col space-y-1">
            <button
              type="button"
              onClick={() => scrollToSection('top')}
              className="rounded-lg px-3 py-2 text-left text-sm font-medium text-slate-200 hover:bg-white/5"
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('features')}
              className="rounded-lg px-3 py-2 text-left text-sm font-medium text-slate-200 hover:bg-white/5"
            >
              Features
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('how-it-works')}
              className="rounded-lg px-3 py-2 text-left text-sm font-medium text-slate-200 hover:bg-white/5"
            >
              How It Works
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-800/80">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                setCurrentView('student');
              }}
              className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 text-xs font-semibold text-slate-200"
            >
              Join as Student
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                if (loggedInEducator.signedIn) {
                  setCurrentView('teacher');
                } else {
                  setAuthModalOpen(true);
                }
              }}
              className="rounded-xl bg-indigo-600 px-3 py-2.5 text-xs font-semibold text-white"
            >
              {loggedInEducator.signedIn ? 'Dashboard' : 'Login'}
            </button>
          </div>
        </div>
      )}
    </header>
  );
}

