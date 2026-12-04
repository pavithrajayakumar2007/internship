import { Complaint, Household } from '../types';

export interface GovernanceMetrics {
  totalHouseholds: number;
  totalPopulation: number;
  tapFunctionalPct: number;
  tapFunctionalCount: number;
  toiletFunctionalPct: number;
  toiletFunctionalCount: number;
  rwhInstalledPct: number;
  rwhInstalledCount: number;
  drainageCoveredPct: number;
  drainageCoveredCount: number;
  waterSafePct: number;
  waterSafeCount: number;
  pendingComplaintsCount: number;
  resolvedComplaintsCount: number;
  wardStats: Array<{
    ward: number;
    households: number;
    members: number;
    tapFunctional: number;
    toiletFunctional: number;
    rwhInstalled: number;
    drainageCovered: number;
    waterSafe: number;
    pendingComplaints: number;
    complianceScore: number;
  }>;
}

export function computeGovernanceMetrics(
  households: Household[],
  complaints: Complaint[]
): GovernanceMetrics {
  const total = households.length || 1;
  const totalPopulation = households.reduce((acc, h) => acc + h.family_members, 0);
  const tapFunctionalCount = households.filter(
    (h) => h.tap_connection_jjm === 'Functional'
  ).length;
  const toiletFunctionalCount = households.filter(
    (h) => h.toilet_facility_sbm === 'Proper & Functional'
  ).length;
  const rwhInstalledCount = households.filter(
    (h) => h.rainwater_harvesting === 'Installed'
  ).length;
  const drainageCoveredCount = households.filter(
    (h) => h.drainage_system === 'Covered & Proper'
  ).length;
  const waterSafeCount = households.filter((h) =>
    h.water_quality_status.startsWith('Safe')
  ).length;

  const pendingComplaintsCount = complaints.filter(
    (c) => c.status === 'Pending Review'
  ).length;
  const resolvedComplaintsCount = complaints.filter(
    (c) => c.status === 'Resolved'
  ).length;

  const wardStats = [1, 2, 3, 4, 5].map((ward) => {
    const list = households.filter((h) => h.ward === ward);
    const count = list.length || 1;
    const tapFunctional = list.filter((h) => h.tap_connection_jjm === 'Functional').length;
    const toiletFunctional = list.filter(
      (h) => h.toilet_facility_sbm === 'Proper & Functional'
    ).length;
    const rwhInstalled = list.filter((h) => h.rainwater_harvesting === 'Installed').length;
    const drainageCovered = list.filter((h) => h.drainage_system === 'Covered & Proper').length;
    const waterSafe = list.filter((h) => h.water_quality_status.startsWith('Safe')).length;
    const pendingComplaints = complaints.filter(
      (c) =>
        c.status === 'Pending Review' &&
        list.some((h) => h.house_id === c.house_id)
    ).length;

    const complianceScore = Math.round(
      ((tapFunctional + toiletFunctional + rwhInstalled + drainageCovered + waterSafe) /
        (count * 5)) *
        100
    );

    return {
      ward,
      households: list.length,
      members: list.reduce((a, b) => a + b.family_members, 0),
      tapFunctional,
      toiletFunctional,
      rwhInstalled,
      drainageCovered,
      waterSafe,
      pendingComplaints,
      complianceScore,
    };
  });

  return {
    totalHouseholds: households.length,
    totalPopulation,
    tapFunctionalPct: Math.round((tapFunctionalCount / total) * 100),
    tapFunctionalCount,
    toiletFunctionalPct: Math.round((toiletFunctionalCount / total) * 100),
    toiletFunctionalCount,
    rwhInstalledPct: Math.round((rwhInstalledCount / total) * 100),
    rwhInstalledCount,
    drainageCoveredPct: Math.round((drainageCoveredCount / total) * 100),
    drainageCoveredCount,
    waterSafePct: Math.round((waterSafeCount / total) * 100),
    waterSafeCount,
    pendingComplaintsCount,
    resolvedComplaintsCount,
    wardStats,
  };
}

export function getHouseholdSchemeEligibility(h: Household): {
  eligibleSchemes: string[];
  missingFacilities: string[];
  dailyWaterNeedLitres: number;
  isFullyCompliant: boolean;
} {
  const eligibleSchemes: string[] = [];
  const missingFacilities: string[] = [];

  if (h.tap_connection_jjm !== 'Functional') {
    eligibleSchemes.push('JJM 2.0 (Har Ghar Jal)');
    missingFacilities.push(`Tap Connection (${h.tap_connection_jjm})`);
  }
  if (h.toilet_facility_sbm !== 'Proper & Functional') {
    eligibleSchemes.push('SBM-G Phase II (IHHL / ODF+)');
    missingFacilities.push(`Toilet Facility (${h.toilet_facility_sbm})`);
  }
  if (h.rainwater_harvesting !== 'Installed') {
    eligibleSchemes.push('Jal Shakti Abhiyan (Catch the Rain)');
    missingFacilities.push('Rainwater Harvesting (Not Installed)');
  }
  if (h.drainage_system !== 'Covered & Proper') {
    eligibleSchemes.push('AMRUT 2.0 (Covered Sewerage/Drainage)');
    missingFacilities.push(`Drainage (${h.drainage_system})`);
  }
  if (!h.water_quality_status.startsWith('Safe')) {
    eligibleSchemes.push('Amrit Sarovar / Atal Bhujal Surveillance');
    missingFacilities.push(`Water Quality (${h.water_quality_status})`);
  }

  return {
    eligibleSchemes,
    missingFacilities,
    dailyWaterNeedLitres: h.family_members * 55,
    isFullyCompliant: missingFacilities.length === 0,
  };
}

export function exportGovernanceCsv(
  households: Household[],
  complaints: Complaint[]
): void {
  const headers = [
    'House ID',
    'Owner Name',
    'Address',
    'Ward',
    'Family Members',
    '55 LPCD Demand (L/day)',
    'Tap Connection (JJM)',
    'Toilet Status (SBM-G)',
    'Rainwater Harvesting',
    'Drainage System (AMRUT)',
    'Water Quality',
    'Complaint Status',
    'Eligible Schemes',
  ];

  const rows = households.map((h) => {
    const audit = getHouseholdSchemeEligibility(h);
    return [
      h.house_id,
      h.owner_name,
      h.address,
      String(h.ward),
      String(h.family_members),
      String(audit.dailyWaterNeedLitres),
      h.tap_connection_jjm,
      h.toilet_facility_sbm,
      h.rainwater_harvesting,
      h.drainage_system,
      h.water_quality_status,
      h.complaint_status,
      audit.eligibleSchemes.join(' | ') || 'Fully Compliant',
    ];
  });

  const pendingSection = [
    [],
    ['UNRESOLVED / PENDING CITIZEN COMPLAINTS'],
    ['Complaint ID', 'House ID', 'Owner Name', 'Disputed Field', 'Status', 'Description', 'Created At'],
    ...complaints
      .filter((c) => c.status === 'Pending Review')
      .map((c) => [
        c.id,
        c.house_id,
        c.owner_name,
        c.disputed_field,
        c.status,
        c.description,
        c.created_at,
      ]),
  ];

  const escapeCell = (val: string) => `"${String(val).replace(/"/g, '""')}"`;
  const csvContent = [...[headers, ...rows], ...pendingSection]
    .map((r) => r.map(escapeCell).join(','))
    .join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `AquaNiti_Water_Report_${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
