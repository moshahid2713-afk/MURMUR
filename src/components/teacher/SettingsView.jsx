import { Database, RotateCcw, Shield, Sliders } from 'lucide-react';
import { useMurmur } from '../../context/MurmurContext';
import { murmurDataService, SUPABASE_CONFIG } from '../../services/supabaseClient';
import Badge from '../common/Badge';

export default function SettingsView() {
  const { settings, updateSettings, resetDemoData } = useMurmur();
  const status = murmurDataService.getConnectionStatus();

  return (
    <div className="space-y-6 max-w-3xl">
      {/* Classroom Interaction Preferences */}
      <div className="murmur-surface rounded-2xl p-6 space-y-5">
        <div className="flex items-center gap-2.5">
          <Sliders className="h-4 w-4 text-indigo-400" />
          <h2 className="font-display text-base font-semibold text-white">
            Classroom Preferences
          </h2>
        </div>

        <div className="space-y-4 divide-y divide-slate-800/80">
          <div className="flex items-center justify-between gap-4 pt-1">
            <div>
              <p className="text-sm font-medium text-white">Allow anonymous written comments</p>
              <p className="text-xs text-slate-400">
                Lets students attach a short 240-character question alongside their signal.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.allowTextComments}
              onClick={() =>
                updateSettings({ allowTextComments: !settings.allowTextComments })
              }
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                settings.allowTextComments ? 'bg-indigo-600' : 'bg-slate-700'
              }`}
            >
              <span
                className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${
                  settings.allowTextComments ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          <div className="flex items-center justify-between gap-4 pt-4">
            <div>
              <p className="text-sm font-medium text-white">Live pulse indicator</p>
              <p className="text-xs text-slate-400">
                Displays the animated live status badge during active lectures.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.showLivePulseIndicator}
              onClick={() =>
                updateSettings({
                  showLivePulseIndicator: !settings.showLivePulseIndicator,
                })
              }
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                settings.showLivePulseIndicator ? 'bg-indigo-600' : 'bg-slate-700'
              }`}
            >
              <span
                className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${
                  settings.showLivePulseIndicator ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          <div className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-white">Confusion alert threshold</p>
                <p className="text-xs text-slate-400">
                  Highlight the overview banner when confusion + repeat requests reach this level.
                </p>
              </div>
              <span className="font-mono text-sm font-semibold text-indigo-300">
                {settings.confusionAlertThreshold}%
              </span>
            </div>
            <input
              type="range"
              min={15}
              max={60}
              step={5}
              value={settings.confusionAlertThreshold}
              onChange={(e) =>
                updateSettings({ confusionAlertThreshold: Number(e.target.value) })
              }
              className="mt-3 w-full accent-indigo-500 cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* Supabase Architecture & Phase 2 Readiness */}
      <div className="murmur-surface rounded-2xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <Database className="h-4 w-4 text-indigo-400" />
            <h2 className="font-display text-base font-semibold text-white">
              Data &amp; Supabase Architecture
            </h2>
          </div>
          <Badge variant="amber" dot>
            {status.label}
          </Badge>
        </div>

        <p className="text-xs leading-relaxed text-slate-400">
          MURMUR Phase 1 operates completely in frontend demo mode using local &amp; cross-tab
          browser state so you can test the Student Portal and Teacher Dashboard without any
          database setup. The Supabase service contract is prepared in{' '}
          <code className="rounded bg-slate-900 px-1.5 py-0.5 font-mono text-indigo-300">
            src/services/supabaseClient.js
          </code>{' '}
          for Phase 2 Realtime persistence.
        </p>

        <div className="grid gap-3 rounded-xl border border-slate-800 bg-slate-950/60 p-4 text-xs sm:grid-cols-3">
          <div>
            <p className="text-slate-500">Sessions Table</p>
            <p className="mt-0.5 font-mono text-slate-200">{SUPABASE_CONFIG.tables.sessions}</p>
          </div>
          <div>
            <p className="text-slate-500">Topics Table</p>
            <p className="mt-0.5 font-mono text-slate-200">{SUPABASE_CONFIG.tables.topics}</p>
          </div>
          <div>
            <p className="text-slate-500">Feedback Table</p>
            <p className="mt-0.5 font-mono text-slate-200">{SUPABASE_CONFIG.tables.feedback}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800/80">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Shield className="h-4 w-4 text-emerald-400" />
            <span>Zero student PII stored in Phase 1 or Phase 2 schema.</span>
          </div>

          <button
            type="button"
            onClick={resetDemoData}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:border-indigo-400/50 hover:text-white transition-colors cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Demo Data
          </button>
        </div>
      </div>
    </div>
  );
}

