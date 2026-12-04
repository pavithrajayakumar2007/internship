export type Language = 'en' | 'ta' | 'hi';

export type UserRole = 'citizen' | 'official';

export interface UserSession {
  id: string;
  email: string;
  role: UserRole;
  displayName: string;
  mode: 'supabase' | 'local';
}

export type TapConnectionStatus = 'Functional' | 'Non-Functional' | 'Not Connected';
export type ToiletFacilityStatus = 'Proper & Functional' | 'Needs Repair' | 'None';
export type RainwaterHarvestingStatus = 'Installed' | 'Not Installed';
export type DrainageSystemStatus = 'Covered & Proper' | 'Open' | 'Blocked';
export type WaterQualityStatus =
  | 'Safe – pH 7.2, Low Turbidity'
  | 'Alert – High Turbidity'
  | 'Needs Testing';
export type ComplaintStatus = 'None' | 'Pending Review' | 'Resolved';

export interface Household {
  house_id: string;
  owner_name: string;
  address: string;
  ward: number;
  family_members: number;
  tap_connection_jjm: TapConnectionStatus;
  toilet_facility_sbm: ToiletFacilityStatus;
  rainwater_harvesting: RainwaterHarvestingStatus;
  drainage_system: DrainageSystemStatus;
  water_quality_status: WaterQualityStatus;
  complaint_status: ComplaintStatus;
  updated_at: string;
}

export type DisputedField =
  | 'Tap Connection'
  | 'Toilet Status'
  | 'Rainwater Harvesting'
  | 'Drainage System'
  | 'Family Count'
  | 'Water Quality';

export interface Complaint {
  id: string;
  house_id: string;
  owner_name: string;
  disputed_field: DisputedField;
  description: string;
  submitted_by: string;
  status: 'Pending Review' | 'Resolved';
  admin_note?: string;
  created_at: string;
  resolved_at?: string;
}

export interface SchemeRule {
  id: string;
  code: string;
  title: string;
  titleTa: string;
  titleHi: string;
  tagline: string;
  taglineTa: string;
  taglineHi: string;
  targetStandard: string;
  eligibilityRules: string[];
  eligibilityRulesTa: string[];
  eligibilityRulesHi: string[];
  sustainabilityTarget: string;
  imageUrl?: string;
}

export interface GovernanceDocument {
  id: string;
  title: string;
  scheme_code: string;
  file_name: string;
  file_type: 'PDF' | 'Image' | 'Guideline';
  file_size: string;
  uploaded_by: string;
  uploaded_at: string;
  summary: string;
  data_url?: string;
}

export interface QAPost {
  id: string;
  question: string;
  asked_by: string;
  ward: number;
  created_at: string;
  official_answer?: string;
  answered_by?: string;
  answered_at?: string;
}

export interface AIMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}
