import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  FileText,
  Printer,
  X,
} from 'lucide-react';
import { Translations } from '../i18n/translations';
import {
  computeGovernanceMetrics,
  exportGovernanceCsv,
  getHouseholdSchemeEligibility,
} from '../lib/auditHelpers';
import { Complaint, DisputedField, Household, UserRole } from '../types';
import { ComplaintFormPanel } from './ComplaintFormPanel';

interface HomeDashboardProps {
  t: Translations;
  role: UserRole;
  userEmail: string;
  households: Household[];
  complaints: Complaint[];
  onNavigateTab: (tab: 'home' | 'monitor' | 'registry' | 'docs' | 'ai') => void;
  onSubmitComplaint: (payload: {
    house_id: string;
    owner_name: string;
    disputed_field: DisputedField;
    description: string;
    submitted_by: string;
  }) => Promise<void>;
}

interface KPIRingCardProps {
  label: string;
  pct: number;
  countText: string;
  strokeColor: string;
  textColor: string;
}

const KPIRingCard: React.FC<KPIRingCardProps> = ({
  label,
  pct,
  countText,
  strokeColor,
  textColor,
}) => {
  const radius = 28;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (pct / 100) * circumference;

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex items-center gap-4">
      <div className="relative w-16 h-16 shrink-0 flex items-center justify-center">
        <svg className="w-16 h-16 -rotate-90" viewBox="0 0 68 68" aria-hidden="true">
          <circle
            cx="34"
            cy="34"
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth="6"
            className="text-slate-100 dark:text-slate-800"
          />
          <motion.circle
            cx="34"
            cy="34"
            r={radius}
            fill="none"
            stroke={strokeColor}
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          />
        </svg>
        <span className={`absolute text-sm font-bold font-mono-tabular ${textColor}`}>
          {pct}%
        </span>
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-xs font-medium text-slate-600 dark:text-slate-400 leading-snug">
          {label}
        </p>
        <p className="mt-1 text-base font-bold font-mono-tabular text-slate-900 dark:text-slate-100">
          {countText}
        </p>
      </div>
    </div>
  );
};

export const HomeDashboard: React.FC<HomeDashboardProps> = ({
  t,
  role,
  userEmail,
  households,
  complaints,
  onNavigateTab,
  onSubmitComplaint,
}) => {
  const [showReportModal, setShowReportModal] = useState(false);
  const [showQuickComplaint, setShowQuickComplaint] = useState(false);
  const [heroError, setHeroError] = useState(false);

  const metrics = useMemo(
    () => computeGovernanceMetrics(households, complaints),
    [households, complaints]
  );

  const pendingComplaints = useMemo(
    () => complaints.filter((c) => c.status === 'Pending Review'),
    [complaints]
  );

  const householdsWithGaps = useMemo(
    () =>
      households
        .map((h) => ({ household: h, audit: getHouseholdSchemeEligibility(h) }))
        .filter((item) => !item.audit.isFullyCompliant),
    [households]
  );

  const kpiCards = [
    {
      label: t.kpiTapCoverage,
      pct: metrics.tapFunctionalPct,
      countText: `${metrics.tapFunctionalCount}/${metrics.totalHouseholds}`,
      strokeColor: '#0e7490',
      textColor: 'text-cyan-700 dark:text-cyan-400',
    },
    {
      label: t.kpiToiletCoverage,
      pct: metrics.toiletFunctionalPct,
      countText: `${metrics.toiletFunctionalCount}/${metrics.totalHouseholds}`,
      strokeColor: '#15803d',
      textColor: 'text-emerald-700 dark:text-emerald-400',
    },
    {
      label: t.kpiRwhCoverage,
      pct: metrics.rwhInstalledPct,
      countText: `${metrics.rwhInstalledCount}/${metrics.totalHouseholds}`,
      strokeColor: '#0284c7',
      textColor: 'text-sky-700 dark:text-sky-400',
    },
    {
      label: t.kpiDrainageCoverage,
      pct: metrics.drainageCoveredPct,
      countText: `${metrics.drainageCoveredCount}/${metrics.totalHouseholds}`,
      strokeColor: '#0f766e',
      textColor: 'text-teal-700 dark:text-teal-400',
    },
    {
      label: t.kpiWaterSafe,
      pct: metrics.waterSafePct,
      countText: `${metrics.waterSafeCount}/${metrics.totalHouseholds}`,
      strokeColor: '#16a34a',
      textColor: 'text-emerald-700 dark:text-emerald-400',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Executive Hero Summary Banner */}
      <section className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800">
        <div className="relative min-h-[180px] sm:min-h-[210px] flex items-end">
          {!heroError ? (
            <img
              src="/src/assets/images/hero_water_governance_1796394782846.jpg"
              alt="Community water tower and recharge lake"
              referrerPolicy="no-referrer"
              onError={() => setHeroError(true)}
              className="absolute inset-0 w-full h-full object-cover"
            />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-cyan-900 to-slate-900" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/55 to-slate-950/20" />

          <div className="relative z-10 w-full p-5 sm:p-6 flex flex-col lg:flex-row lg:items-end justify-between gap-4 text-white">
            <div>
              <p className="text-xs font-medium text-cyan-300 mb-1">
                {metrics.totalHouseholds} {t.householdsLabel} · {metrics.totalPopulation}{' '}
                {t.membersLabel} · Wards 1–5
              </p>
              <h1 className="font-display text-xl sm:text-3xl font-bold tracking-tight text-balance">
                {t.appTitle} — {t.appSubtitle}
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              {role === 'official' ? (
                <>
                  <button
                    type="button"
                    onClick={() => setShowReportModal(true)}
                    className="min-h-[44px] rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs sm:text-sm font-semibold px-4 py-2 inline-flex items-center gap-2 transition-colors whitespace-nowrap"
                  >
                    <Download className="w-4 h-4 shrink-0" />
                    <span>{t.downloadReportPdf}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => exportGovernanceCsv(households, complaints)}
                    className="min-h-[44px] rounded-xl bg-white/15 hover:bg-white/25 backdrop-blur-sm text-white border border-white/25 text-xs sm:text-sm font-semibold px-4 py-2 inline-flex items-center gap-2 transition-colors whitespace-nowrap"
                  >
                    <FileSpreadsheet className="w-4 h-4 shrink-0" />
                    <span>{t.downloadReportCsv}</span>
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowQuickComplaint((v) => !v)}
                  className="min-h-[44px] rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs sm:text-sm font-semibold px-4 py-2 inline-flex items-center gap-2 transition-colors whitespace-nowrap"
                >
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{t.complaintBoxTitle}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Immediate Post-Login Citizen Data Correction Box (Expandable) */}
      {showQuickComplaint && (
        <section>
          <ComplaintFormPanel
            t={t}
            households={households}
            submittedByEmail={userEmail}
            onSubmitComplaint={async (payload) => {
              await onSubmitComplaint(payload);
            }}
          />
        </section>
      )}

      {/* 6 KPI Grid: 5 Animated Rings + Pending Complaints Escalation Card */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {kpiCards.map((card) => (
          <KPIRingCard key={card.label} {...card} />
        ))}

        {/* Unresolved Citizen Complaints Count Card */}
        <button
          type="button"
          onClick={() => onNavigateTab('registry')}
          className="text-left rounded-2xl border border-amber-300/70 dark:border-amber-800/70 bg-amber-50/70 dark:bg-amber-950/30 p-4 flex items-center gap-4 hover:bg-amber-100/70 dark:hover:bg-amber-950/50 transition-colors"
        >
          <div className="w-16 h-16 rounded-2xl bg-amber-500/15 dark:bg-amber-500/20 text-amber-700 dark:text-amber-300 flex flex-col items-center justify-center shrink-0">
            <span className="text-2xl font-bold font-mono-tabular">
              {metrics.pendingComplaintsCount}
            </span>
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-amber-900 dark:text-amber-200">
              {t.kpiPendingComplaints}
            </p>
            <p className="mt-1 text-xs text-amber-800/80 dark:text-amber-300/80">
              {metrics.resolvedComplaintsCount} {t.statusResolved} ·{' '}
              {metrics.pendingComplaintsCount} {t.statusPendingReview}
            </p>
          </div>
        </button>
      </section>

      {/* Ward-Wise Interactive Bar Chart + Pending Complaints Preview */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Ward Compliance Bar Chart */}
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <div className="flex items-center justify-between gap-4 mb-5">
            <h2 className="font-display text-base sm:text-lg font-semibold text-slate-900 dark:text-slate-100">
              {t.wardBreakdownTitle}
            </h2>
            {role === 'citizen' && (
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {t.adminOnlyReportNote}
              </span>
            )}
          </div>

          <div className="space-y-4">
            {metrics.wardStats.map((w) => (
              <div key={w.ward} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs sm:text-sm">
                  <span className="font-medium text-slate-800 dark:text-slate-200">
                    {t.wardLabel} {w.ward}{' '}
                    <span className="text-slate-500 dark:text-slate-400 font-normal">
                      · {w.households} {t.householdsLabel} · {w.members} {t.membersLabel}
                    </span>
                  </span>
                  <span className="font-mono-tabular font-semibold text-cyan-700 dark:text-cyan-400">
                    {w.complianceScore}%
                  </span>
                </div>
                <div className="h-3 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <motion.div
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: w.complianceScore / 100 }}
                    transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                    style={{ transformOrigin: 'left' }}
                    className={`h-full rounded-full ${
                      w.complianceScore >= 80
                        ? 'bg-emerald-600'
                        : w.complianceScore >= 60
                          ? 'bg-cyan-600'
                          : 'bg-amber-600'
                    }`}
                  />
                </div>
                <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-slate-500 dark:text-slate-400 font-mono-tabular">
                  <span>Tap {w.tapFunctional}/{w.households}</span>
                  <span>Toilet {w.toiletFunctional}/{w.households}</span>
                  <span>RWH {w.rwhInstalled}/{w.households}</span>
                  <span>Drain {w.drainageCovered}/{w.households}</span>
                  <span>Safe Water {w.waterSafe}/{w.households}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Unresolved Complaints & Scheme Coverage Summary */}
        <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center justify-between gap-2 mb-4">
              <h2 className="font-display text-base sm:text-lg font-semibold text-slate-900 dark:text-slate-100">
                {t.complaintCenterTitle}
              </h2>
              <button
                type="button"
                onClick={() => onNavigateTab('registry')}
                className="text-xs font-semibold text-cyan-700 dark:text-cyan-400 hover:underline whitespace-nowrap"
              >
                {t.navRegistry}
              </button>
            </div>

            {pendingComplaints.length === 0 ? (
              <div className="rounded-xl border border-emerald-200 dark:border-emerald-900/50 bg-emerald-50 dark:bg-emerald-950/30 p-4 flex items-center gap-3 text-sm text-emerald-800 dark:text-emerald-200">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                <span>All citizen data correction complaints are resolved.</span>
              </div>
            ) : (
              <div className="space-y-3">
                {pendingComplaints.slice(0, 4).map((cmp) => (
                  <div
                    key={cmp.id}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-3.5"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-mono-tabular font-semibold text-slate-900 dark:text-slate-100">
                        {cmp.house_id} · {cmp.owner_name}
                      </span>
                      <span className="font-semibold text-amber-700 dark:text-amber-300 whitespace-nowrap">
                        {t.statusPendingReview}
                      </span>
                    </div>
                    <p className="mt-1 text-xs font-medium text-cyan-700 dark:text-cyan-400">
                      {cmp.disputed_field}
                    </p>
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
                      {cmp.description}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => onNavigateTab('ai')}
            className="w-full min-h-[44px] rounded-xl bg-slate-900 dark:bg-slate-100 hover:bg-slate-800 dark:hover:bg-white text-white dark:text-slate-900 text-xs sm:text-sm font-semibold px-4 py-2.5 transition-colors whitespace-nowrap"
          >
            {t.aiTitle} →
          </button>
        </div>
      </section>

      {/* Official Admin Printable PDF Governance Report Modal */}
      {showReportModal && role === 'official' && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 rounded-2xl border border-slate-200 dark:border-slate-700 max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden">
            <div className="no-print px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-cyan-700 dark:text-cyan-400" />
                <h3 className="font-display font-bold text-base sm:text-lg">
                  {t.appTitle} — Executive Water &amp; Sanitation Report
                </h3>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="min-h-[40px] rounded-lg bg-cyan-700 hover:bg-cyan-800 text-white text-xs font-semibold px-3.5 py-2 inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <Printer className="w-4 h-4" />
                  <span>Print / Save PDF</span>
                </button>
                <button
                  type="button"
                  onClick={() => exportGovernanceCsv(households, complaints)}
                  className="min-h-[40px] rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold px-3.5 py-2 inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <FileSpreadsheet className="w-4 h-4" />
                  <span>{t.downloadReportCsv}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowReportModal(false)}
                  aria-label="Close report"
                  className="min-h-[40px] min-w-[40px] rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="p-6 overflow-y-auto space-y-6 text-sm">
              <div className="border-b border-slate-200 dark:border-slate-800 pb-4">
                <h2 className="font-display text-xl font-bold">
                  AquaNiti — Executive Water &amp; Sanitation Report
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Generated on {new Date().toLocaleDateString()} · Total Households:{' '}
                  {metrics.totalHouseholds} · Total Residents: {metrics.totalPopulation}
                </p>
              </div>

              <div>
                <h3 className="font-semibold text-base mb-2">1. Scheme Coverage Summary</h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                  <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800">
                    Tap Water (JJM): <strong>{metrics.tapFunctionalPct}%</strong> (
                    {metrics.tapFunctionalCount}/{metrics.totalHouseholds})
                  </div>
                  <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800">
                    Functional Toilets (SBM-G): <strong>{metrics.toiletFunctionalPct}%</strong> (
                    {metrics.toiletFunctionalCount}/{metrics.totalHouseholds})
                  </div>
                  <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800">
                    Rainwater Harvesting: <strong>{metrics.rwhInstalledPct}%</strong> (
                    {metrics.rwhInstalledCount}/{metrics.totalHouseholds})
                  </div>
                  <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800">
                    Covered Drainage (AMRUT): <strong>{metrics.drainageCoveredPct}%</strong> (
                    {metrics.drainageCoveredCount}/{metrics.totalHouseholds})
                  </div>
                  <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800">
                    Water Quality Safe: <strong>{metrics.waterSafePct}%</strong> (
                    {metrics.waterSafeCount}/{metrics.totalHouseholds})
                  </div>
                  <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800">
                    Pending Complaints: <strong>{metrics.pendingComplaintsCount}</strong>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="font-semibold text-base mb-2">
                  2. Unanswered / Pending Citizen Complaints ({pendingComplaints.length})
                </h3>
                {pendingComplaints.length === 0 ? (
                  <p className="text-xs text-slate-600">No pending citizen complaints.</p>
                ) : (
                  <div className="space-y-2">
                    {pendingComplaints.map((c) => (
                      <div
                        key={c.id}
                        className="p-3 rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50/50 dark:bg-amber-950/20 text-xs"
                      >
                        <div className="font-semibold">
                          {c.id} · {c.house_id} ({c.owner_name}) — {c.disputed_field} [Pending Review]
                        </div>
                        <p className="mt-1 text-slate-600 dark:text-slate-300">{c.description}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <h3 className="font-semibold text-base mb-2">
                  3. Households with Infrastructure Gaps &amp; Eligible Schemes (
                  {householdsWithGaps.length})
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                        <th className="py-2 pr-3">ID</th>
                        <th className="py-2 pr-3">Owner</th>
                        <th className="py-2 pr-3">Ward</th>
                        <th className="py-2 pr-3">Missing Facilities</th>
                        <th className="py-2">Eligible Schemes</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {householdsWithGaps.map(({ household, audit }) => (
                        <tr key={household.house_id}>
                          <td className="py-2 pr-3 font-mono-tabular font-semibold">
                            {household.house_id}
                          </td>
                          <td className="py-2 pr-3">{household.owner_name}</td>
                          <td className="py-2 pr-3 font-mono-tabular">W{household.ward}</td>
                          <td className="py-2 pr-3">{audit.missingFacilities.join(', ')}</td>
                          <td className="py-2">{audit.eligibleSchemes.join(', ')}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
