import React, { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Send } from 'lucide-react';
import { Translations } from '../i18n/translations';
import { DisputedField, Household } from '../types';

interface ComplaintFormPanelProps {
  t: Translations;
  households: Household[];
  defaultHouseId?: string;
  submittedByEmail?: string;
  onSubmitComplaint: (payload: {
    house_id: string;
    owner_name: string;
    disputed_field: DisputedField;
    description: string;
    submitted_by: string;
  }) => Promise<void>;
  compact?: boolean;
}

const DISPUTED_FIELDS: DisputedField[] = [
  'Tap Connection',
  'Toilet Status',
  'Rainwater Harvesting',
  'Drainage System',
  'Family Count',
  'Water Quality',
];

export const ComplaintFormPanel: React.FC<ComplaintFormPanelProps> = ({
  t,
  households,
  defaultHouseId = '',
  submittedByEmail = 'citizen@aquaniti.org',
  onSubmitComplaint,
  compact = false,
}) => {
  const [houseId, setHouseId] = useState(defaultHouseId || 'HH-01');
  const [ownerName, setOwnerName] = useState('');
  const [disputedField, setDisputedField] = useState<DisputedField>('Tap Connection');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (defaultHouseId) {
      setHouseId(defaultHouseId);
    }
  }, [defaultHouseId]);

  useEffect(() => {
    const match = households.find(
      (h) => h.house_id.toUpperCase() === houseId.trim().toUpperCase()
    );
    if (match) {
      setOwnerName(match.owner_name);
    }
  }, [houseId, households]);

  const fieldLabel = (field: DisputedField) => {
    switch (field) {
      case 'Tap Connection':
        return t.fieldTap;
      case 'Toilet Status':
        return t.fieldToilet;
      case 'Rainwater Harvesting':
        return t.fieldRwh;
      case 'Drainage System':
        return t.fieldDrainage;
      case 'Water Quality':
        return t.fieldWaterQuality;
      case 'Family Count':
        return t.fieldFamilyCount;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    if (!houseId.trim() || !ownerName.trim() || !description.trim()) {
      setErrorMsg('Please enter House ID, Owner Name, and issue details.');
      return;
    }
    setSubmitting(true);
    try {
      await onSubmitComplaint({
        house_id: houseId.trim().toUpperCase(),
        owner_name: ownerName.trim(),
        disputed_field: disputedField,
        description: description.trim(),
        submitted_by: submittedByEmail,
      });
      setDescription('');
      setSuccessMsg(`${t.complaintSuccess} (${houseId.trim().toUpperCase()})`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to submit complaint');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className={`rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 ${
        compact ? 'p-4' : 'p-5 sm:p-6'
      }`}
    >
      <div className="mb-4">
        <h3 className="text-base sm:text-lg font-semibold text-slate-900 dark:text-slate-100">
          {t.complaintBoxTitle}
        </h3>
        <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
          {t.complaintBoxSubtitle}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              {t.houseIdLabel}
            </label>
            <select
              value={houseId}
              onChange={(e) => setHouseId(e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-600"
            >
              {households.map((h) => (
                <option key={h.house_id} value={h.house_id}>
                  {h.house_id} · {h.owner_name} (Ward {h.ward})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              {t.ownerNameLabel}
            </label>
            <input
              type="text"
              value={ownerName}
              onChange={(e) => setOwnerName(e.target.value)}
              required
              className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-600"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
            {t.disputedFieldLabel}
          </label>
          <select
            value={disputedField}
            onChange={(e) => setDisputedField(e.target.value as DisputedField)}
            className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-600"
          >
            {DISPUTED_FIELDS.map((f) => (
              <option key={f} value={f}>
                {fieldLabel(f)}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
            {t.complaintDescLabel}
          </label>
          <textarea
            rows={compact ? 2 : 3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe the discrepancy observed at your household..."
            required
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-600"
          />
        </div>

        {errorMsg && (
          <div className="flex items-center gap-2 rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 px-3 py-2 text-xs text-red-700 dark:text-red-300">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50 dark:bg-emerald-950/40 px-3 py-2 text-xs text-emerald-700 dark:text-emerald-300">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-medium text-sm px-4 py-2.5 transition-colors disabled:opacity-60 whitespace-nowrap"
        >
          <Send className="w-4 h-4 shrink-0" />
          <span>{submitting ? '...' : t.submitComplaintBtn}</span>
        </button>
      </form>
    </div>
  );
};
