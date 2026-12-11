import { useMemo, useState } from 'react';
import { Search, Check, Filter, MessageSquareOff } from 'lucide-react';
import { useMurmur } from '../../context/MurmurContext';
import { FEEDBACK_ORDER, FEEDBACK_TYPES } from '../../data/demoData';
import Badge from '../common/Badge';

export default function FeedbackView() {
  const { activeTeacherSession, getSessionMetrics, toggleResolveFeedback } = useMurmur();

  const [filterType, setFilterType] = useState('all');
  const [onlyWithComments, setOnlyWithComments] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const metrics = activeTeacherSession
    ? getSessionMetrics(activeTeacherSession.id)
    : { sessionResponses: [] };

  const filteredResponses = useMemo(() => {
    return metrics.sessionResponses.filter((item) => {
      if (filterType !== 'all' && item.type !== filterType) return false;
      if (onlyWithComments && !item.comment) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const inComment = (item.comment || '').toLowerCase().includes(q);
        const inTopic = (item.topic || '').toLowerCase().includes(q);
        if (!inComment && !inTopic) return false;
      }
      return true;
    });
  }, [metrics.sessionResponses, filterType, onlyWithComments, searchQuery]);

  if (!activeTeacherSession) return null;

  return (
    <div className="space-y-5">
      {/* Filter Toolbar */}
      <div className="murmur-surface rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search anonymous comments or topics..."
              className="w-full rounded-xl border border-slate-700/80 bg-slate-950/65 py-2.5 pl-10 pr-4 text-xs text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={() => setOnlyWithComments((prev) => !prev)}
            className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
              onlyWithComments
                ? 'border-indigo-400/40 bg-indigo-500/15 text-indigo-200'
                : 'border-slate-700/80 bg-slate-900/60 text-slate-300 hover:text-white'
            }`}
          >
            <Filter className="h-3.5 w-3.5" />
            Written notes only
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setFilterType('all')}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              filterType === 'all'
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-900/80 text-slate-400 hover:text-white'
            }`}
          >
            All ({metrics.sessionResponses.length})
          </button>

          {FEEDBACK_ORDER.map((key) => {
            const meta = FEEDBACK_TYPES[key];
            const count = metrics.counts?.[key] ?? 0;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setFilterType(key)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  filterType === key
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-900/80 text-slate-400 hover:text-white'
                }`}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`} />
                {meta.shortLabel} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Feedback Stream */}
      {filteredResponses.length === 0 ? (
        <div className="murmur-surface rounded-2xl p-12 text-center">
          <MessageSquareOff className="mx-auto h-8 w-8 text-slate-600" />
          <p className="mt-3 text-sm font-medium text-slate-300">
            No matching anonymous feedback found
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Try clearing your search or filters, or submit a response from the Student Portal.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredResponses.map((item) => {
            const meta = FEEDBACK_TYPES[item.type];
            return (
              <div
                key={item.id}
                className={`murmur-surface rounded-2xl p-4 sm:p-5 transition-opacity ${
                  item.resolved ? 'opacity-65' : ''
                }`}
              >
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${meta.badgeClass}`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`} />
                        {meta.label}
                      </span>
                      <span className="rounded-md bg-slate-800/80 px-2 py-0.5 text-xs font-medium text-slate-200">
                        {item.topic}
                      </span>
                      <span className="font-mono text-[11px] text-slate-500">
                        {new Date(item.createdAt).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                      {item.isDemo ? (
                        <Badge variant="slate">Demo Data</Badge>
                      ) : (
                        <Badge variant="indigo">Session Input</Badge>
                      )}
                    </div>

                    {item.comment ? (
                      <p className="text-sm leading-relaxed text-slate-100">“{item.comment}”</p>
                    ) : (
                      <p className="text-xs italic text-slate-500">
                        Anonymous signal submitted without an optional written comment.
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleResolveFeedback(item.id)}
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                      item.resolved
                        ? 'border-emerald-500/35 bg-emerald-500/15 text-emerald-300'
                        : 'border-slate-700/80 bg-slate-900/70 text-slate-300 hover:border-indigo-400/40 hover:text-white'
                    }`}
                  >
                    <Check className="h-3.5 w-3.5" />
                    {item.resolved ? 'Addressed' : 'Mark addressed'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

