export default function Logo({ size = 'md', showTagline = false, onClick }) {
  const iconSizes = {
    sm: 'h-8 w-8',
    md: 'h-9 w-9',
    lg: 'h-11 w-11',
  };

  const textSizes = {
    sm: 'text-base',
    md: 'text-lg',
    lg: 'text-xl',
  };

  const Wrapper = onClick ? 'button' : 'div';

  return (
    <Wrapper
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`inline-flex items-center gap-3 text-left ${
        onClick ? 'group cursor-pointer focus:outline-none' : ''
      }`}
    >
      <div
        className={`relative flex items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 via-indigo-600 to-violet-600 shadow-lg shadow-indigo-950/60 ring-1 ring-white/15 transition-transform duration-200 ${
          onClick ? 'group-hover:scale-105' : ''
        } ${iconSizes[size]}`}
      >
        {/* Minimalist sound-wave / pulse classroom mark */}
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="h-5 w-5 text-white"
          aria-hidden="true"
        >
          <path
            d="M4 13.5V10.5M8 16.5V7.5M12 19V5M16 15.5V8.5M20 13V11"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
        </svg>
      </div>

      <div className="flex flex-col">
        <span
          className={`font-display font-bold tracking-tight text-white leading-none ${textSizes[size]}`}
        >
          MURMUR
        </span>
        {showTagline && (
          <span className="mt-1 text-[11px] font-medium tracking-wide text-slate-400">
            The Classroom That Hears Everyone.
          </span>
        )}
      </div>
    </Wrapper>
  );
}

