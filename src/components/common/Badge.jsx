export default function Badge({
  children,
  variant = 'indigo',
  dot = false,
  pulse = false,
  className = '',
}) {
  const variants = {
    indigo: 'bg-indigo-500/12 text-indigo-300 border-indigo-400/25',
    emerald: 'bg-emerald-500/12 text-emerald-300 border-emerald-400/25',
    amber: 'bg-amber-500/12 text-amber-300 border-amber-400/25',
    rose: 'bg-rose-500/12 text-rose-300 border-rose-400/25',
    sky: 'bg-sky-500/12 text-sky-300 border-sky-400/25',
    slate: 'bg-slate-800/80 text-slate-300 border-slate-700/70',
  };

  const dotColors = {
    indigo: 'bg-indigo-400',
    emerald: 'bg-emerald-400',
    amber: 'bg-amber-400',
    rose: 'bg-rose-400',
    sky: 'bg-sky-400',
    slate: 'bg-slate-400',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium leading-none ${
        variants[variant] || variants.indigo
      } ${className}`}
    >
      {dot && (
        <span
          className={`h-1.5 w-1.5 rounded-full ${dotColors[variant] || dotColors.indigo} ${
            pulse ? 'animate-pulse-soft' : ''
          }`}
        />
      )}
      {children}
    </span>
  );
}

