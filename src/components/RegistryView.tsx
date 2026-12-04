import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Edit3,
  Plus,
  Search,
  Users,
  X,
} from 'lucide-react';
import { Translations } from '../i18n/translations';
import { getHouseholdSchemeEligibility } from '../lib/auditHelpers';
import {
  Complaint,
  DisputedField,
  DrainageSystemStatus,
  Household,
  RainwaterHarvestingStatus,
  TapConnectionStatus,
  ToiletFacilityStatus,
  UserRole,
  WaterQualityStatus,
} from '../types';
import { ComplaintFormPanel } from './ComplaintFormPanel';

interface RegistryViewProps {
  t: Translations;
  role: UserRole;
  userEmail: string;
  households: Household[];
  complaints: Complaint[];
  onSaveHousehold: (household: Household, isNew: boolean) => Promise<void>;
  onSubmitComplaint: (payload: {
    house_id: string;
    owner_name: string;
    disputed_field: DisputedField;
    description: string;
    submitted_by: string;
  }) => Promise<void>;
  onResolveComplaint: (
    id: string,
    status: 'Pending Review' | 'Resolved',
    adminNote?: string
  ) => Promise<void>;
}

const EMPTY_HOUSEHOLD: Household = {
  house_id: '',
  owner_name: '',
  address: '',
  ward: 1,
  family_members: 4,
  tap_connection_jjm: 'Not Connected',
  toilet_facility_sbm: 'Proper & Functional',
  rainwater_harvesting: 'Not Installed',
  drainage_system: 'Covered & Proper',
  water_quality_status: 'Safe – pH 7.2, Low Turbidity',
  complaint_status: 'None',
  updated_at: new Date().toISOString(),
};

export const RegistryView: React.FC<RegistryViewProps> = ({
  t,
  role,
  userEmail,
  households,
  complaints,
  onSaveHousehold,
  onSubmitComplaint,
  onResolveComplaint,
}) => {
  const [search, setSearch] = useState('');
  const [wardFilter, setWardFilter] = useState<number | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'gaps'>('all');
  const [editingHousehold, setEditingHousehold] = useState<Household | null>(null);
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [savingHousehold, setSavingHousehold] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [complaintTargetHouseId, setComplaintTargetHouseId] = useState<string | null>(null);
  const [resolvingId, setResolvingId] = useState<string | null>(null);

  const filteredHouseholds = useMemo(() => {
    const q = search.trim().toLowerCase();
    return households.filter((h) => {
      if (wardFilter !== 'all' && h.ward !== wardFilter) return false;
      if (statusFilter === 'pending' && h.complaint_status !== 'Pending Review') {
        return false;
      }
      if (statusFilter === 'gaps' && getHouseholdSchemeEligibility(h).isFullyCompliant) {
        return false;
      }
      if (!q) return true;
      return (
        h.house_id.toLowerCase().includes(q) ||
        h.owner_name.toLowerCase().includes(q) ||
        h.address.toLowerCase().includes(q)
      );
    });
  }, [households, search, wardFilter, statusFilter]);

  const translateStatus = (val: string) => {
    switch (val) {
      case 'Functional':
        return t.statusFunctional;
      case 'Non-Functional':
        return t.statusNonFunctional;
      case 'Not Connected':
        return t.statusNotConnected;
      case 'Proper & Functional':
        return t.statusProperFunctional;
      case 'Needs Repair':
        return t.statusNeedsRepair;
      case 'None':
        return t.statusNone;
      case 'Installed':
        return t.statusInstalled;
      case 'Not Installed':
        return t.statusNotInstalled;
      case 'Covered & Proper':
        return t.statusCoveredProper;
      case 'Open':
        return t.statusOpen;
      case 'Blocked':
        return t.statusBlocked;
      case 'Pending Review':
        return t.statusPendingReview;
      case 'Resolved':
        return t.statusResolved;
      default:
        return val;
    }
  };

  const openAddModal = () => {
    const nextNum = households.length + 1;
    setIsAddingNew(true);
    setFormError(null);
    setEditingHousehold({
      ...EMPTY_HOUSEHOLD,
      house_id: `HH-${String(nextNum).padStart(2, '0')}`,
    });
  };

  const openEditModal = (h: Household) => {
    setIsAddingNew(false);
    setFormError(null);
    setEditingHousehold({ ...h });
  };

  const handleSaveModal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingHousehold) return;
    setFormError(null);
    setSavingHousehold(true);
    try {
      await onSaveHousehold(editingHousehold, isAddingNew);
      setEditingHousehold(null);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to save household');
    } finally {
      setSavingHousehold(false);
    }
  };

  const handleToggleComplaint = async (c: Complaint) => {
    setResolvingId(c.id);
    try {
      const nextStatus = c.status === 'Pending Review' ? 'Resolved' : 'Pending Review';
      await onResolveComplaint(
        c.id,
        nextStatus,
        nextStatus === 'Resolved'
          ? 'Verified & resolved by Official Governance Desk.'
          : 'Reopened for field re-inspection.'
      );
    } finally {
      setResolvingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Search, Ward Filter & Segmented Controls */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 pl-10 pr-4 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-600"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <select
              value={wardFilter}
              onChange={(e) =>
                setWardFilter(e.target.value === 'all' ? 'all' : Number(e.target.value))
              }
              aria-label={t.wardLabel}
              className="min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 text-xs sm:text-sm font-medium text-slate-900 dark:text-slate-100"
            >
              <option value="all">{t.allWards}</option>
              {[1, 2, 3, 4, 5].map((w) => (
                <option key={w} value={w}>
                  {t.wardLabel} {w}
                </option>
              ))}
            </select>

            {role === 'official' && (
              <button
                type="button"
                onClick={openAddModal}
                className="min-h-[44px] rounded-xl bg-cyan-700 hover:bg-cyan-800 text-white text-xs sm:text-sm font-semibold px-4 py-2 inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
              >
                <Plus className="w-4 h-4 shrink-0" />
                <span>{t.addHouseholdBtn}</span>
              </button>
            )}
          </div>
        </div>

        {/* Interactive Filter Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 w-fit">
          {(
            [
              { id: 'all', label: `${t.filterAll.split('(')[0].trim()} (${households.length})` },
              { id: 'pending', label: t.filterPending },
              { id: 'gaps', label: t.filterGaps },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                statusFilter === tab.id
                  ? 'bg-white dark:bg-slate-900 text-cyan-700 dark:text-cyan-400 shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </section>

      {/* Household Cards Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filteredHouseholds.map((h) => {
          const audit = getHouseholdSchemeEligibility(h);
          return (
            <article
              key={h.house_id}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-mono-tabular text-cyan-700 dark:text-cyan-400 font-semibold">
                      {h.house_id} · {t.wardLabel} {h.ward} · {h.family_members} {t.membersLabel}
                    </p>
                    <h3 className="mt-1 font-display text-base font-bold text-slate-900 dark:text-slate-100 truncate">
                      {h.owner_name}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      {h.address}
                    </p>
                  </div>

                  <span
                    className={`shrink-0 text-xs font-semibold px-2.5 py-1 rounded-lg border whitespace-nowrap ${
                      audit.isFullyCompliant
                        ? 'border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300'
                        : 'border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300'
                    }`}
                  >
                    {audit.isFullyCompliant
                      ? 'Compliant'
                      : `${audit.missingFacilities.length} Gap${audit.missingFacilities.length > 1 ? 's' : ''}`}
                  </span>
                </div>

                {/* Facility Status Matrix */}
                <dl className="mt-4 grid grid-cols-2 gap-x-3 gap-y-2 text-xs border-t border-slate-100 dark:divide-slate-800 dark:border-slate-800 pt-3">
                  <div>
                    <dt className="text-slate-500 dark:text-slate-400">{t.fieldTap}</dt>
                    <dd
                      className={`font-semibold ${
                        h.tap_connection_jjm === 'Functional'
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-red-700 dark:text-red-400'
                      }`}
                    >
                      {translateStatus(h.tap_connection_jjm)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500 dark:text-slate-400">{t.fieldToilet}</dt>
                    <dd
                      className={`font-semibold ${
                        h.toilet_facility_sbm === 'Proper & Functional'
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-amber-700 dark:text-amber-400'
                      }`}
                    >
                      {translateStatus(h.toilet_facility_sbm)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500 dark:text-slate-400">{t.fieldRwh}</dt>
                    <dd
                      className={`font-semibold ${
                        h.rainwater_harvesting === 'Installed'
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-amber-700 dark:text-amber-400'
                      }`}
                    >
                      {translateStatus(h.rainwater_harvesting)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500 dark:text-slate-400">{t.fieldDrainage}</dt>
                    <dd
                      className={`font-semibold ${
                        h.drainage_system === 'Covered & Proper'
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-red-700 dark:text-red-400'
                      }`}
                    >
                      {translateStatus(h.drainage_system)}
                    </dd>
                  </div>
                  <div className="col-span-2">
                    <dt className="text-slate-500 dark:text-slate-400">{t.fieldWaterQuality}</dt>
                    <dd
                      className={`font-semibold ${
                        h.water_quality_status.startsWith('Safe')
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-amber-700 dark:text-amber-400'
                      }`}
                    >
                      {h.water_quality_status} ·{' '}
                      <span className="font-mono-tabular text-slate-600 dark:text-slate-300">
                        {audit.dailyWaterNeedLitres} L/day (55 LPCD)
                      </span>
                    </dd>
                  </div>
                </dl>

                {h.complaint_status !== 'None' && (
                  <div
                    className={`mt-3 rounded-xl px-3 py-2 text-xs font-medium flex items-center gap-2 ${
                      h.complaint_status === 'Pending Review'
                        ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-200 border border-amber-200 dark:border-amber-800'
                        : 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-800'
                    }`}
                  >
                    {h.complaint_status === 'Pending Review' ? (
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                    ) : (
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    )}
                    <span>
                      Complaint: {translateStatus(h.complaint_status)}
                    </span>
                  </div>
                )}
              </div>

              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setComplaintTargetHouseId(h.house_id)}
                  className="min-h-[40px] rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold px-3 py-1.5 text-slate-700 dark:text-slate-200 transition-colors whitespace-nowrap"
                >
                  {t.reportDataIssueBtn}
                </button>

                {role === 'official' && (
                  <button
                    type="button"
                    onClick={() => openEditModal(h)}
                    className="min-h-[40px] rounded-lg bg-cyan-700 hover:bg-cyan-800 text-white text-xs font-semibold px-3 py-1.5 inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>{t.editHouseholdBtn}</span>
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </section>

      {filteredHouseholds.length === 0 && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center">
          <Users className="w-8 h-8 text-slate-400 mx-auto mb-2" />
          <p className="text-sm text-slate-600 dark:text-slate-400">
            No households match the selected filter criteria.
          </p>
        </div>
      )}

      {/* Citizen Data Correction Complaint Center */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100">
              {t.complaintCenterTitle}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {complaints.filter((c) => c.status === 'Pending Review').length}{' '}
              {t.statusPendingReview} · {complaints.filter((c) => c.status === 'Resolved').length}{' '}
              {t.statusResolved}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setComplaintTargetHouseId('HH-01')}
            className="min-h-[44px] rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs sm:text-sm font-semibold px-4 py-2 whitespace-nowrap self-start"
          >
            {t.complaintBoxTitle}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {complaints.map((c) => (
            <div
              key={c.id}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 p-4 flex flex-col justify-between gap-3"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-mono-tabular font-bold text-slate-900 dark:text-slate-100">
                    {c.id} · {c.house_id} · {c.owner_name}
                  </span>
                  <span
                    className={`font-semibold whitespace-nowrap ${
                      c.status === 'Pending Review'
                        ? 'text-amber-700 dark:text-amber-300'
                        : 'text-emerald-700 dark:text-emerald-400'
                    }`}
                  >
                    {translateStatus(c.status)}
                  </span>
                </div>
                <p className="mt-1.5 text-xs font-semibold text-cyan-700 dark:text-cyan-400">
                  {c.disputed_field}
                </p>
                <p className="mt-1 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                  {c.description}
                </p>
                {c.admin_note && (
                  <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                    Note: {c.admin_note}
                  </p>
                )}
              </div>

              {role === 'official' && (
                <div className="pt-2 border-t border-slate-200 dark:border-slate-700 flex justify-end">
                  <button
                    type="button"
                    disabled={resolvingId === c.id}
                    onClick={() => handleToggleComplaint(c)}
                    className={`min-h-[40px] rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                      c.status === 'Pending Review'
                        ? 'bg-emerald-700 hover:bg-emerald-800 text-white'
                        : 'border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    {c.status === 'Pending Review' ? t.markResolvedBtn : t.reopenPendingBtn}
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Raise Complaint Modal */}
      {complaintTargetHouseId && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-xl w-full relative">
            <button
              type="button"
              onClick={() => setComplaintTargetHouseId(null)}
              aria-label="Close complaint box"
              className="absolute right-3 top-3 z-10 min-h-[36px] min-w-[36px] rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center text-slate-500"
            >
              <X className="w-4 h-4" />
            </button>
            <ComplaintFormPanel
              t={t}
              households={households}
              defaultHouseId={complaintTargetHouseId}
              submittedByEmail={userEmail}
              onSubmitComplaint={async (payload) => {
                await onSubmitComplaint(payload);
              }}
            />
          </div>
        </div>
      )}

      {/* Official Add / Edit Household Modal */}
      {editingHousehold && role === 'official' && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 max-w-2xl w-full max-h-[90vh] overflow-y-auto p-5 sm:p-6">
            <div className="flex items-center justify-between gap-4 mb-4">
              <h3 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100">
                {isAddingNew ? t.addHouseholdBtn : `${t.editHouseholdBtn}: ${editingHousehold.house_id}`}
              </h3>
              <button
                type="button"
                onClick={() => setEditingHousehold(null)}
                className="min-h-[40px] min-w-[40px] rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveModal} className="space-y-4 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                    House ID
                  </label>
                  <input
                    type="text"
                    value={editingHousehold.house_id}
                    disabled={!isAddingNew}
                    onChange={(e) =>
                      setEditingHousehold({ ...editingHousehold, house_id: e.target.value })
                    }
                    required
                    className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 disabled:opacity-60"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                    {t.ownerNameLabel}
                  </label>
                  <input
                    type="text"
                    value={editingHousehold.owner_name}
                    onChange={(e) =>
                      setEditingHousehold({ ...editingHousehold, owner_name: e.target.value })
                    }
                    required
                    className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                    Address
                  </label>
                  <input
                    type="text"
                    value={editingHousehold.address}
                    onChange={(e) =>
                      setEditingHousehold({ ...editingHousehold, address: e.target.value })
                    }
                    required
                    className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                    {t.wardLabel} (1–5)
                  </label>
                  <select
                    value={editingHousehold.ward}
                    onChange={(e) =>
                      setEditingHousehold({ ...editingHousehold, ward: Number(e.target.value) })
                    }
                    className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3"
                  >
                    {[1, 2, 3, 4, 5].map((w) => (
                      <option key={w} value={w}>
                        Ward {w}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                    {t.fieldFamilyCount}
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    value={editingHousehold.family_members}
                    onChange={(e) =>
                      setEditingHousehold({
                        ...editingHousehold,
                        family_members: Number(e.target.value) || 1,
                      })
                    }
                    className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                    {t.fieldTap}
                  </label>
                  <select
                    value={editingHousehold.tap_connection_jjm}
                    onChange={(e) =>
                      setEditingHousehold({
                        ...editingHousehold,
                        tap_connection_jjm: e.target.value as TapConnectionStatus,
                      })
                    }
                    className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3"
                  >
                    <option value="Functional">Functional</option>
                    <option value="Non-Functional">Non-Functional</option>
                    <option value="Not Connected">Not Connected</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                    {t.fieldToilet}
                  </label>
                  <select
                    value={editingHousehold.toilet_facility_sbm}
                    onChange={(e) =>
                      setEditingHousehold({
                        ...editingHousehold,
                        toilet_facility_sbm: e.target.value as ToiletFacilityStatus,
                      })
                    }
                    className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3"
                  >
                    <option value="Proper & Functional">Proper &amp; Functional</option>
                    <option value="Needs Repair">Needs Repair</option>
                    <option value="None">None</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                    {t.fieldRwh}
                  </label>
                  <select
                    value={editingHousehold.rainwater_harvesting}
                    onChange={(e) =>
                      setEditingHousehold({
                        ...editingHousehold,
                        rainwater_harvesting: e.target.value as RainwaterHarvestingStatus,
                      })
                    }
                    className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3"
                  >
                    <option value="Installed">Installed</option>
                    <option value="Not Installed">Not Installed</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                    {t.fieldDrainage}
                  </label>
                  <select
                    value={editingHousehold.drainage_system}
                    onChange={(e) =>
                      setEditingHousehold({
                        ...editingHousehold,
                        drainage_system: e.target.value as DrainageSystemStatus,
                      })
                    }
                    className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3"
                  >
                    <option value="Covered & Proper">Covered &amp; Proper</option>
                    <option value="Open">Open</option>
                    <option value="Blocked">Blocked</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                    {t.fieldWaterQuality}
                  </label>
                  <select
                    value={editingHousehold.water_quality_status}
                    onChange={(e) =>
                      setEditingHousehold({
                        ...editingHousehold,
                        water_quality_status: e.target.value as WaterQualityStatus,
                      })
                    }
                    className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3"
                  >
                    <option value="Safe – pH 7.2, Low Turbidity">Safe – pH 7.2, Low Turbidity</option>
                    <option value="Alert – High Turbidity">Alert – High Turbidity</option>
                    <option value="Needs Testing">Needs Testing</option>
                  </select>
                </div>
              </div>

              {formError && (
                <div className="rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 px-3 py-2 text-xs text-red-700 dark:text-red-300">
                  {formError}
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingHousehold(null)}
                  className="min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 px-4 text-xs font-semibold"
                >
                  {t.cancelBtn}
                </button>
                <button
                  type="submit"
                  disabled={savingHousehold}
                  className="min-h-[44px] rounded-xl bg-cyan-700 hover:bg-cyan-800 text-white px-5 text-xs font-semibold"
                >
                  {savingHousehold ? '...' : t.saveChangesBtn}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
