import React from 'react';
import { motion } from 'motion/react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Droplets,
  Lock,
  RefreshCw,
  ShieldAlert,
  Waves,
} from 'lucide-react';
import {
  SAFE_PH_MAX,
  SAFE_PH_MIN,
  SAFE_TURBIDITY_MAX,
  TANK_CAPACITY_LITRES,
  useWaterMonitor,
} from '../context/WaterMonitorContext';
import { Translations } from '../i18n/translations';

interface LiveMonitorViewProps {
  t: Translations;
}

function formatCountdown(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const LiveMonitorView: React.FC<LiveMonitorViewProps> = ({ t }) => {
  const {
    reading,
    history,
    secondsUntilNextUpdate,
    testErrorActive,
    alertState,
    simulateNextUpdate,
    toggleTestError,
  } = useWaterMonitor();

  const isPhSafe = reading.ph >= SAFE_PH_MIN && reading.ph <= SAFE_PH_MAX;
  const isTurbiditySafe = reading.turbidity <= SAFE_TURBIDITY_MAX;
  const isLevelHealthy = reading.waterLevelPct >= 30;

  const phPositionPct = Math.min(100, Math.max(0, (reading.ph / 14) * 100));
  const turbidityWidthPct = Math.min(100, Math.max(4, (reading.turbidity / 8) * 100));
  const countdownProgressPct = ((600 - secondsUntilNextUpdate) / 600) * 100;

  return (
    <div className="space-y-6">
      {/* Local Detailed Alert Banner inside Live Monitor */}
      {alertState.hasAlert ? (
        <section
          role="alert"
          className="rounded-2xl border border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/40 p-4 sm:p-5 text-red-950 dark:text-red-100"
        >
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-red-600 text-white flex items-center justify-center shrink-0">
                <ShieldAlert className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-display text-base sm:text-lg font-bold">
                  {t.monitorAlertActiveHeading}
                </h2>
                <ul className="mt-1.5 space-y-1 text-xs sm:text-sm text-red-900 dark:text-red-200">
                  {alertState.reasons.map((reason, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="font-mono-tabular font-bold shrink-0">
                        0{idx + 1}.
                      </span>
                      <span>{reason}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {testErrorActive && (
              <button
                type="button"
                onClick={toggleTestError}
                className="min-h-[40px] rounded-xl bg-red-700 hover:bg-red-800 text-white text-xs font-semibold px-4 py-2 whitespace-nowrap self-start"
              >
                {t.monitorResetAlert}
              </button>
            )}
          </div>
        </section>
      ) : (
        <section className="rounded-2xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/70 dark:bg-emerald-950/30 p-4 flex items-center gap-3 text-emerald-900 dark:text-emerald-100">
          <CheckCircle2 className="w-5 h-5 text-emerald-700 dark:text-emerald-400 shrink-0" />
          <p className="text-xs sm:text-sm font-medium">{t.monitorNominalBanner}</p>
        </section>
      )}

      {/* Header + 10-Min Schedule Status + Prototype Controls */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">
              {t.monitorTitle}
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              {t.monitorSubtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={simulateNextUpdate}
              className="min-h-[44px] rounded-xl bg-cyan-700 hover:bg-cyan-800 text-white text-xs sm:text-sm font-semibold px-4 py-2 inline-flex items-center gap-2 transition-colors whitespace-nowrap"
            >
              <RefreshCw className="w-4 h-4 shrink-0" />
              <span>{t.monitorSimulateBtn}</span>
            </button>

            <button
              type="button"
              onClick={toggleTestError}
              className={`min-h-[44px] rounded-xl border text-xs sm:text-sm font-semibold px-4 py-2 inline-flex items-center gap-2 transition-colors whitespace-nowrap ${
                testErrorActive
                  ? 'border-red-600 bg-red-600 text-white hover:bg-red-700'
                  : 'border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 hover:bg-amber-100 dark:hover:bg-amber-900/50'
              }`}
            >
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>
                {testErrorActive ? t.monitorResetAlert : t.monitorTestErrorBtn}
              </span>
            </button>
          </div>
        </div>

        {/* Last Updated & Next Scheduled 10-Minute Update Indicator */}
        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-4 text-slate-600 dark:text-slate-300">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-cyan-700 dark:text-cyan-400" />
              <span>
                {t.monitorLastUpdated}:{' '}
                <strong className="font-mono-tabular text-slate-900 dark:text-slate-100">
                  {new Date(reading.lastUpdatedIso).toLocaleTimeString()}
                </strong>
              </span>
            </span>
            <span className="text-slate-400">·</span>
            <span className="font-mono-tabular">
              Cycle #{reading.cycleCount}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-slate-600 dark:text-slate-300">
              {t.monitorNextUpdateIn}:{' '}
              <strong className="font-mono-tabular text-cyan-700 dark:text-cyan-400">
                {formatCountdown(secondsUntilNextUpdate)}
              </strong>
            </span>
            <div className="w-28 h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-cyan-600 transition-all duration-500"
                style={{ width: `${Math.max(4, countdownProgressPct)}%` }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* 4 Live Sensor Parameter Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* 1. pH Value */}
        <article className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {t.monitorPhLabel}
              </p>
              <p
                className={`mt-1 font-display text-3xl font-bold font-mono-tabular ${
                  isPhSafe
                    ? 'text-slate-900 dark:text-slate-100'
                    : 'text-red-700 dark:text-red-400'
                }`}
              >
                {reading.ph.toFixed(2)}{' '}
                <span className="text-sm font-normal text-slate-500">pH</span>
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-cyan-50 dark:bg-cyan-950/50 text-cyan-700 dark:text-cyan-400 flex items-center justify-center shrink-0">
              <Activity className="w-5 h-5" />
            </div>
          </div>

          <div className="space-y-2">
            <div className="relative h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              {/* Highlighted 6.5 - 8.5 safe band */}
              <div
                className="absolute top-0 bottom-0 bg-emerald-500/25 dark:bg-emerald-500/30"
                style={{ left: '46.4%', width: '14.3%' }}
              />
              <motion.div
                animate={{ left: `calc(${phPositionPct}% - 5px)` }}
                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                className={`absolute top-0 bottom-0 w-2.5 rounded-full ${
                  isPhSafe ? 'bg-cyan-700 dark:bg-cyan-400' : 'bg-red-600'
                }`}
              />
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500 dark:text-slate-400 font-mono-tabular">
                Safe: 6.5–8.5
              </span>
              <span
                className={`font-semibold ${
                  isPhSafe
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : 'text-red-700 dark:text-red-400'
                }`}
              >
                {isPhSafe ? t.monitorStatusSafe : t.monitorStatusBreach}
              </span>
            </div>
          </div>
        </article>

        {/* 2. Turbidity Value */}
        <article className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {t.monitorTurbidityLabel}
              </p>
              <p
                className={`mt-1 font-display text-3xl font-bold font-mono-tabular ${
                  isTurbiditySafe
                    ? 'text-slate-900 dark:text-slate-100'
                    : 'text-red-700 dark:text-red-400'
                }`}
              >
                {reading.turbidity.toFixed(2)}{' '}
                <span className="text-sm font-normal text-slate-500">NTU</span>
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-sky-50 dark:bg-sky-950/50 text-sky-700 dark:text-sky-400 flex items-center justify-center shrink-0">
              <Waves className="w-5 h-5" />
            </div>
          </div>

          <div className="space-y-2">
            <div className="h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <motion.div
                initial={false}
                animate={{ scaleX: turbidityWidthPct / 100 }}
                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                style={{ transformOrigin: 'left' }}
                className={`h-full rounded-full ${
                  isTurbiditySafe ? 'bg-sky-600' : 'bg-red-600'
                }`}
              />
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500 dark:text-slate-400 font-mono-tabular">
                Target: 0.5–5.0 NTU
              </span>
              <span
                className={`font-semibold ${
                  isTurbiditySafe
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : 'text-red-700 dark:text-red-400'
                }`}
              >
                {isTurbiditySafe ? t.monitorStatusSafe : t.monitorStatusBreach}
              </span>
            </div>
          </div>
        </article>

        {/* 3. Water Level */}
        <article className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {t.monitorWaterLevelLabel}
              </p>
              <p
                className={`mt-1 font-display text-3xl font-bold font-mono-tabular ${
                  isLevelHealthy
                    ? 'text-slate-900 dark:text-slate-100'
                    : 'text-amber-700 dark:text-amber-400'
                }`}
              >
                {reading.waterLevelPct}%
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-teal-50 dark:bg-teal-950/50 text-teal-700 dark:text-teal-400 flex items-center justify-center shrink-0">
              <Droplets className="w-5 h-5" />
            </div>
          </div>

          <div className="space-y-2">
            <div className="h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <motion.div
                initial={false}
                animate={{ scaleX: reading.waterLevelPct / 100 }}
                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                style={{ transformOrigin: 'left' }}
                className={`h-full rounded-full ${
                  isLevelHealthy ? 'bg-teal-600' : 'bg-amber-600'
                }`}
              />
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500 dark:text-slate-400 font-mono-tabular">
                {reading.waterLevelLitres.toLocaleString()} /{' '}
                {TANK_CAPACITY_LITRES.toLocaleString()} L
              </span>
              <span
                className={`font-semibold ${
                  isLevelHealthy
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : 'text-amber-700 dark:text-amber-400'
                }`}
              >
                {isLevelHealthy ? t.monitorStatusSafe : t.monitorStatusBreach}
              </span>
            </div>
          </div>
        </article>

        {/* 4. Tap Status (Permanently Open) */}
        <article className="rounded-2xl border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/40 dark:bg-emerald-950/20 p-5 flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs font-medium text-slate-600 dark:text-slate-300">
                {t.monitorTapStatusLabel}
              </p>
              <p className="mt-1 font-display text-3xl font-bold text-emerald-700 dark:text-emerald-400">
                {t.monitorTapOpen}
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300 flex items-center justify-center shrink-0">
              <Lock className="w-5 h-5" />
            </div>
          </div>

          <div className="pt-2 border-t border-emerald-200/70 dark:border-emerald-900/50 text-xs text-emerald-800 dark:text-emerald-200">
            {t.monitorTapPermanentNote}
          </div>
        </article>
      </section>

      {/* Recent 10-Minute Interval History Table */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
        <h2 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100 mb-4">
          {t.monitorHistoryHeading}
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 text-xs">
                <th className="py-2.5 pr-4">{t.monitorLastUpdated}</th>
                <th className="py-2.5 pr-4">{t.monitorPhLabel}</th>
                <th className="py-2.5 pr-4">{t.monitorTurbidityLabel}</th>
                <th className="py-2.5 pr-4">{t.monitorWaterLevelLabel}</th>
                <th className="py-2.5 pr-4">{t.monitorTapStatusLabel}</th>
                <th className="py-2.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono-tabular">
              {history.map((entry) => (
                <tr key={entry.id}>
                  <td className="py-2.5 pr-4 text-slate-700 dark:text-slate-300">
                    {new Date(entry.timestamp).toLocaleTimeString()}
                  </td>
                  <td
                    className={`py-2.5 pr-4 font-semibold ${
                      entry.ph >= SAFE_PH_MIN && entry.ph <= SAFE_PH_MAX
                        ? 'text-slate-900 dark:text-slate-100'
                        : 'text-red-700 dark:text-red-400'
                    }`}
                  >
                    {entry.ph.toFixed(2)} pH
                  </td>
                  <td
                    className={`py-2.5 pr-4 font-semibold ${
                      entry.turbidity <= SAFE_TURBIDITY_MAX
                        ? 'text-slate-900 dark:text-slate-100'
                        : 'text-red-700 dark:text-red-400'
                    }`}
                  >
                    {entry.turbidity.toFixed(2)} NTU
                  </td>
                  <td className="py-2.5 pr-4 text-slate-900 dark:text-slate-100">
                    {entry.waterLevelPct}%
                  </td>
                  <td className="py-2.5 pr-4 font-sans font-semibold text-emerald-700 dark:text-emerald-400">
                    {t.monitorTapOpen}
                  </td>
                  <td
                    className={`py-2.5 font-sans font-semibold ${
                      entry.status === 'Nominal'
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-red-700 dark:text-red-400'
                    }`}
                  >
                    {entry.status === 'Nominal'
                      ? t.monitorStatusSafe
                      : t.monitorStatusBreach}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
