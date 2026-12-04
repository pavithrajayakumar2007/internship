import React from 'react';
import { AlertTriangle, ArrowRight, X } from 'lucide-react';
import { useWaterMonitor } from '../context/WaterMonitorContext';
import { Translations } from '../i18n/translations';

interface GlobalAlertBannerProps {
  t: Translations;
  isAuthenticated: boolean;
  onInspectMonitor?: () => void;
}

export const GlobalAlertBanner: React.FC<GlobalAlertBannerProps> = ({
  t,
  isAuthenticated,
  onInspectMonitor,
}) => {
  const { alertState, clearTestError, testErrorActive } = useWaterMonitor();

  if (!alertState.hasAlert) return null;

  return (
    <div
      role="alert"
      aria-live="assertive"
      className="no-print w-full bg-red-700 dark:bg-red-800 text-white border-b border-red-900/40"
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs sm:text-sm">
        <div className="flex items-start sm:items-center gap-2.5 min-w-0">
          <AlertTriangle className="w-4 h-4 shrink-0 text-amber-200 mt-0.5 sm:mt-0" />
          <div className="min-w-0">
            <span className="font-semibold">{t.globalAlertBannerTitle}: </span>
            <span className="text-red-50">{alertState.reasons[0]}</span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
          {isAuthenticated && onInspectMonitor && (
            <button
              type="button"
              onClick={onInspectMonitor}
              className="min-h-[34px] rounded-lg bg-white/15 hover:bg-white/25 px-3 py-1 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <span>{t.navMonitor}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
          {testErrorActive && (
            <button
              type="button"
              onClick={clearTestError}
              aria-label={t.monitorResetAlert}
              className="min-h-[34px] rounded-lg bg-red-900/60 hover:bg-red-900 px-2.5 py-1 text-xs font-semibold inline-flex items-center gap-1 transition-colors whitespace-nowrap"
            >
              <X className="w-3.5 h-3.5" />
              <span>{t.monitorResetAlert}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
