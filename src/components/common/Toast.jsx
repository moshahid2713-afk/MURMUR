import { CheckCircle2, Info, AlertTriangle, X } from 'lucide-react';
import { useMurmur } from '../../context/MurmurContext';

export default function ToastContainer() {
  const { toasts, dismissToast } = useMurmur();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-4 right-4 z-50 flex w-full max-w-sm flex-col gap-2 px-4 sm:px-0 pointer-events-none"
    >
      {toasts.map((toast) => {
        const iconMap = {
          success: <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />,
          warning: <AlertTriangle className="h-4 w-4 text-amber-400 shrink-0" />,
          info: <Info className="h-4 w-4 text-indigo-400 shrink-0" />,
        };

        return (
          <div
            key={toast.id}
            className="pointer-events-auto murmur-surface-elevated flex items-center justify-between gap-3 rounded-xl px-4 py-3 text-sm text-slate-100 animate-fade-up"
          >
            <div className="flex items-center gap-2.5">
              {iconMap[toast.tone] || iconMap.info}
              <span>{toast.message}</span>
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="rounded-lg p-1 text-slate-400 hover:bg-white/5 hover:text-slate-200 transition-colors"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}

