import { useEffect } from 'react';
import { Loader2, Lock } from 'lucide-react';
import { MurmurProvider, useMurmur } from './context/MurmurContext';
import Navbar from './components/landing/Navbar';
import HeroSection from './components/landing/HeroSection';
import FeaturesSection from './components/landing/FeaturesSection';
import HowItWorksSection from './components/landing/HowItWorksSection';
import Footer from './components/landing/Footer';
import StudentPortal from './components/student/StudentPortal';
import TeacherDashboard from './components/teacher/TeacherDashboard';
import AuthModal from './components/common/AuthModal';
import ToastContainer from './components/common/Toast';

function MurmurShell() {
  const { currentView, authUser, authLoading, setAuthModalOpen, setCurrentView } = useMurmur();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [currentView]);

  const renderTeacherRoute = () => {
    if (authLoading) {
      return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-[#070B19] text-slate-300 gap-3">
          <Loader2 className="h-6 w-6 animate-spin text-indigo-400" />
          <p className="text-sm">Restoring lecturer session...</p>
        </div>
      );
    }

    if (!authUser) {
      return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-[#070B19] px-4 text-center">
          <div className="murmur-surface-elevated max-w-md rounded-2xl p-6 space-y-4">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-300 border border-indigo-400/25">
              <Lock className="h-5 w-5" />
            </div>
            <h1 className="font-display text-xl font-bold text-white">
              Teacher Authentication Required
            </h1>
            <p className="text-sm text-slate-400">
              Sign in with your Supabase lecturer account to open the Teacher Dashboard.
            </p>
            <div className="flex items-center justify-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => setCurrentView('landing')}
                className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-2 text-xs font-semibold text-slate-300 hover:text-white cursor-pointer"
              >
                Back Home
              </button>
              <button
                type="button"
                onClick={() => setAuthModalOpen(true)}
                className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500 cursor-pointer"
              >
                Sign In
              </button>
            </div>
          </div>
        </div>
      );
    }

    return <TeacherDashboard />;
  };

  return (
    <>
      {currentView === 'landing' && (
        <div className="min-h-screen flex flex-col bg-[#070B19]">
          <Navbar />
          <main className="flex-1">
            <HeroSection />
            <FeaturesSection />
            <HowItWorksSection />
          </main>
          <Footer />
        </div>
      )}

      {currentView === 'student' && <StudentPortal />}

      {currentView === 'teacher' && renderTeacherRoute()}

      <AuthModal />
      <ToastContainer />
    </>
  );
}

export default function App() {
  return (
    <MurmurProvider>
      <MurmurShell />
    </MurmurProvider>
  );
}

