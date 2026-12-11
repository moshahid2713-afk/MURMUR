import { KeyRound, MousePointerClick, BarChart3, ArrowRight } from 'lucide-react';
import { useMurmur } from '../../context/MurmurContext';

const STEPS = [
  {
    step: '01',
    icon: KeyRound,
    title: 'Create & share a session code',
    description:
      'Start a lecture in the Teacher Dashboard and display the unique 6-character code at the top of your slide.',
  },
  {
    step: '02',
    icon: MousePointerClick,
    title: 'Students tap one clear signal',
    description:
      'From any phone or laptop, students anonymously choose “I understand”, “I’m confused”, “Please explain again”, or “Give an example”.',
  },
  {
    step: '03',
    icon: BarChart3,
    title: 'Adapt pacing in real time',
    description:
      'Watch comprehension gauges and topic breakdowns shift live, then revisit tricky concepts before moving ahead.',
  },
];

export default function HowItWorksSection() {
  const { setCurrentView } = useMurmur();

  return (
    <section
      id="how-it-works"
      className="border-t border-slate-800/70 bg-slate-950/35 py-20 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-indigo-400">
              How It Works
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Three steps from silence to insight
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setCurrentView('teacher')}
            className="inline-flex items-center gap-2 text-sm font-semibold text-indigo-300 hover:text-indigo-200 transition-colors cursor-pointer"
          >
            Explore the Teacher Dashboard
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {STEPS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="murmur-surface relative rounded-2xl p-6"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-300 border border-indigo-400/20">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="font-mono text-xs font-semibold text-slate-500">
                    STEP {item.step}
                  </span>
                </div>
                <h3 className="mt-5 font-display text-lg font-semibold text-white">
                  {item.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-400">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

