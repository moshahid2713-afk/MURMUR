import { Shield, Activity, Layers } from 'lucide-react';

const FEATURES = [
  {
    icon: Shield,
    title: 'Frictionless Anonymous Feedback',
    description:
      'Students join in seconds using a lecture code with zero logins. Raising a quiet concern feels safe even in a 200-seat hall.',
    accent: 'text-emerald-300 bg-emerald-500/10 border-emerald-500/20',
  },
  {
    icon: Activity,
    title: 'Live Comprehension Insights',
    description:
      'See the balance between understanding, confusion, pacing requests, and example requests update cleanly without distracting slides.',
    accent: 'text-indigo-300 bg-indigo-500/10 border-indigo-500/20',
  },
  {
    icon: Layers,
    title: 'Topic-Level Understanding',
    description:
      'Tag lecture segments as you teach so post-class analytics pinpoint the exact theorem, formula, or code pattern needing review.',
    accent: 'text-sky-300 bg-sky-500/10 border-sky-500/20',
  },
];

export default function FeaturesSection() {
  return (
    <section id="features" className="border-t border-slate-800/70 py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-indigo-400">
            Built for Higher Education
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Clarity without interrupting the lecture
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-400 sm:text-base">
            Designed with university faculty and students so quiet hesitation turns into
            actionable teaching moments.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {FEATURES.map((feature) => {
            const Icon = feature.icon;
            return (
              <div
                key={feature.title}
                className="murmur-surface group rounded-2xl p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-400/30"
              >
                <div
                  className={`inline-flex h-11 w-11 items-center justify-center rounded-xl border ${feature.accent}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-5 font-display text-lg font-semibold text-white">
                  {feature.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-400">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

