import { useState } from 'react';
import { X, Sparkles, Plus, Loader2 } from 'lucide-react';
import { useMurmur } from '../../context/MurmurContext';

export default function CreateSessionModal({ open, onClose }) {
  const { createSession, setTeacherTab } = useMurmur();

  const [courseCode, setCourseCode] = useState('');
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [room, setRoom] = useState('');
  const [topicsInput, setTopicsInput] = useState(
    'Core Intuition, Mathematical Formulation, Worked Example'
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!open) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!courseCode.trim() || !title.trim()) {
      setError('Please provide both a course code and lecture title.');
      return;
    }

    const parsedTopics = topicsInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    setError('');
    setSubmitting(true);
    const result = await createSession({
      courseCode,
      title,
      subtitle: subtitle || 'Interactive Lecture Session',
      room: room || 'Lecture Hall A',
      topics: parsedTopics,
    });
    setSubmitting(false);

    if (!result?.ok) {
      setError(result?.error || 'Could not create session in Supabase.');
      return;
    }

    setCourseCode('');
    setTitle('');
    setSubtitle('');
    setRoom('');
    setError('');
    setTeacherTab('live');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-session-title"
    >
      <div className="murmur-surface-elevated relative w-full max-w-lg rounded-2xl p-6 animate-fade-up">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 hover:bg-white/5 hover:text-white transition-colors"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-2 text-xs font-semibold text-indigo-300">
          <Sparkles className="h-4 w-4" />
          <span>New Classroom Session</span>
        </div>
        <h2 id="create-session-title" className="mt-1.5 font-display text-xl font-bold text-white">
          Create a live lecture session
        </h2>
        <p className="mt-1 text-xs text-slate-400">
          Generates a unique demonstration code students can immediately enter in the Student
          Portal.
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                Course Code *
              </label>
              <input
                type="text"
                value={courseCode}
                onChange={(e) => setCourseCode(e.target.value)}
                placeholder="e.g. PHYS 204"
                className="w-full rounded-xl border border-slate-700/80 bg-slate-950/65 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                Classroom / Hall
              </label>
              <input
                type="text"
                value={room}
                onChange={(e) => setRoom(e.target.value)}
                placeholder="e.g. Engineering 102"
                className="w-full rounded-xl border border-slate-700/80 bg-slate-950/65 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              Course / Lecture Title *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Electromagnetism & Maxwell's Equations"
              className="w-full rounded-xl border border-slate-700/80 bg-slate-950/65 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              Today’s Lecture Focus
            </label>
            <input
              type="text"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              placeholder="e.g. Gauss's Law & Flux Symmetry"
              className="w-full rounded-xl border border-slate-700/80 bg-slate-950/65 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              Lecture Topics (comma-separated)
            </label>
            <input
              type="text"
              value={topicsInput}
              onChange={(e) => setTopicsInput(e.target.value)}
              placeholder="Topic 1, Topic 2, Topic 3"
              className="w-full rounded-xl border border-slate-700/80 bg-slate-950/65 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          {error && (
            <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-xs font-semibold text-slate-300 hover:text-white transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-2.5 text-xs font-semibold text-white shadow-lg shadow-indigo-950/60 hover:from-indigo-500 hover:to-violet-500 disabled:opacity-60 transition-all cursor-pointer"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Creating Session...
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4" />
                  Generate Session Code
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

