import {
  SEED_COMPLAINTS,
  SEED_DOCUMENTS,
  SEED_HOUSEHOLDS,
  SEED_QA_POSTS,
} from '../data/seedData';
import {
  Complaint,
  DisputedField,
  GovernanceDocument,
  Household,
  QAPost,
  UserRole,
  UserSession,
} from '../types';
import { isSupabaseConfigured, supabase } from './supabase';

const LOCAL_CACHE_KEY = 'aquaniti_state_v1';
const SESSION_KEY = 'aquaniti_user_session_v1';

export interface AppDataState {
  households: Household[];
  complaints: Complaint[];
  documents: GovernanceDocument[];
  qaPosts: QAPost[];
}

function readLocalCache(): AppDataState | null {
  try {
    const raw = localStorage.getItem(LOCAL_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<AppDataState>;
    if (Array.isArray(parsed.households) && parsed.households.length > 0) {
      return {
        households: parsed.households,
        complaints: Array.isArray(parsed.complaints) ? parsed.complaints : [...SEED_COMPLAINTS],
        documents: Array.isArray(parsed.documents) ? parsed.documents : [...SEED_DOCUMENTS],
        qaPosts: Array.isArray(parsed.qaPosts) ? parsed.qaPosts : [...SEED_QA_POSTS],
      };
    }
  } catch {
    // ignore storage errors
  }
  return null;
}

function writeLocalCache(state: AppDataState): void {
  try {
    localStorage.setItem(LOCAL_CACHE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota errors
  }
}

export function loadSavedSession(): UserSession | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as UserSession;
  } catch {
    return null;
  }
}

export function saveSession(session: UserSession | null): void {
  try {
    if (!session) {
      localStorage.removeItem(SESSION_KEY);
    } else {
      localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    }
  } catch {
    // ignore
  }
}

export async function signInUser(params: {
  email: string;
  password: string;
  role: UserRole;
  isDemo?: boolean;
}): Promise<UserSession> {
  const cleanEmail = params.email.trim() || (params.role === 'official' ? 'official@aquaniti.org' : 'citizen@aquaniti.org');

  if (isSupabaseConfigured && supabase && !params.isDemo) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: cleanEmail,
      password: params.password,
    });
    if (error) {
      throw new Error(error.message);
    }
    if (data.user) {
      const { data: profile } = await supabase
        .from('profiles')
        .select('role, display_name')
        .eq('id', data.user.id)
        .single();
      const resolvedRole: UserRole =
        profile?.role === 'official' || params.role === 'official' ? 'official' : 'citizen';
      const session: UserSession = {
        id: data.user.id,
        email: data.user.email || cleanEmail,
        role: resolvedRole,
        displayName:
          profile?.display_name ||
          (resolvedRole === 'official' ? 'Ward Governance Official' : 'Citizen Member'),
        mode: 'supabase',
      };
      saveSession(session);
      return session;
    }
  }

  // Fallback / Demo Auth mode (instant zero-glitch launch)
  if (!params.isDemo && !cleanEmail.includes('@')) {
    throw new Error('Please enter a valid email address.');
  }
  const session: UserSession = {
    id: params.role === 'official' ? 'demo-official-01' : 'demo-citizen-01',
    email: cleanEmail,
    role: params.role,
    displayName:
      params.role === 'official'
        ? 'Water & Sanitation Official (Admin)'
        : 'Registered Citizen (Ward Portal)',
    mode: 'local',
  };
  saveSession(session);
  return session;
}

export async function signOutUser(): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    try {
      await supabase.auth.signOut();
    } catch {
      // ignore
    }
  }
  saveSession(null);
}

export async function fetchInitialState(): Promise<AppDataState> {
  if (isSupabaseConfigured && supabase) {
    try {
      const [hhRes, cmpRes, docRes, qaRes] = await Promise.all([
        supabase.from('households').select('*').order('house_id'),
        supabase.from('complaints').select('*').order('created_at', { ascending: false }),
        supabase.from('documents').select('*').order('uploaded_at', { ascending: false }),
        supabase.from('qa_posts').select('*').order('created_at', { ascending: false }),
      ]);
      if (hhRes.data && hhRes.data.length > 0) {
        const supaState: AppDataState = {
          households: hhRes.data as Household[],
          complaints: (cmpRes.data as Complaint[]) || [...SEED_COMPLAINTS],
          documents: (docRes.data as GovernanceDocument[]) || [...SEED_DOCUMENTS],
          qaPosts: (qaRes.data as QAPost[]) || [...SEED_QA_POSTS],
        };
        writeLocalCache(supaState);
        return supaState;
      }
    } catch {
      // fall through to API / seed fallback
    }
  }

  try {
    const res = await fetch('/api/state');
    if (res.ok) {
      const data = (await res.json()) as AppDataState;
      if (Array.isArray(data.households) && data.households.length > 0) {
        writeLocalCache(data);
        return data;
      }
    }
  } catch {
    // fall through to local cache or seed
  }

  const cached = readLocalCache();
  if (cached) return cached;

  const seed: AppDataState = {
    households: [...SEED_HOUSEHOLDS],
    complaints: [...SEED_COMPLAINTS],
    documents: [...SEED_DOCUMENTS],
    qaPosts: [...SEED_QA_POSTS],
  };
  writeLocalCache(seed);
  return seed;
}

export async function submitComplaintRecord(payload: {
  house_id: string;
  owner_name: string;
  disputed_field: DisputedField;
  description: string;
  submitted_by: string;
}): Promise<Complaint> {
  const res = await fetch('/api/complaints', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(err.error || 'Failed to submit complaint');
  }
  const created = (await res.json()) as Complaint;

  if (isSupabaseConfigured && supabase) {
    await supabase.from('complaints').insert(created).select();
    await supabase
      .from('households')
      .update({ complaint_status: 'Pending Review', updated_at: new Date().toISOString() })
      .eq('house_id', created.house_id);
  }
  return created;
}

export async function updateComplaintStatus(
  id: string,
  status: 'Pending Review' | 'Resolved',
  role: UserRole,
  adminNote?: string
): Promise<Complaint> {
  const res = await fetch(`/api/complaints/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      'x-user-role': role,
    },
    body: JSON.stringify({ status, admin_note: adminNote }),
  });
  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(err.error || 'Failed to update complaint status');
  }
  const updated = (await res.json()) as Complaint;

  if (isSupabaseConfigured && supabase) {
    await supabase
      .from('complaints')
      .update({ status: updated.status, admin_note: updated.admin_note, resolved_at: updated.resolved_at })
      .eq('id', id);
  }
  return updated;
}

export async function upsertHouseholdRecord(
  household: Household,
  isNew: boolean,
  role: UserRole
): Promise<Household> {
  const url = isNew
    ? '/api/households'
    : `/api/households/${encodeURIComponent(household.house_id)}`;
  const res = await fetch(url, {
    method: isNew ? 'POST' : 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'x-user-role': role,
    },
    body: JSON.stringify(household),
  });
  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(err.error || 'Failed to save household record');
  }
  const saved = (await res.json()) as Household;

  if (isSupabaseConfigured && supabase) {
    if (isNew) {
      await supabase.from('households').insert(saved);
    } else {
      await supabase.from('households').update(saved).eq('house_id', saved.house_id);
    }
  }
  return saved;
}

export async function uploadGovernanceDocument(
  payload: {
    title: string;
    scheme_code: string;
    file_name: string;
    file_type: 'PDF' | 'Image' | 'Guideline';
    file_size: string;
    summary: string;
    uploaded_by: string;
    data_url?: string;
    rawFile?: File;
  },
  role: UserRole
): Promise<GovernanceDocument> {
  let publicUrl = payload.data_url;

  if (isSupabaseConfigured && supabase && payload.rawFile) {
    const filePath = `${Date.now()}_${payload.file_name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
    const { error: uploadErr } = await supabase.storage
      .from('governance-docs')
      .upload(filePath, payload.rawFile);
    if (!uploadErr) {
      const { data } = supabase.storage.from('governance-docs').getPublicUrl(filePath);
      publicUrl = data.publicUrl;
    }
  }

  const res = await fetch('/api/documents', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-user-role': role,
    },
    body: JSON.stringify({
      title: payload.title,
      scheme_code: payload.scheme_code,
      file_name: payload.file_name,
      file_type: payload.file_type,
      file_size: payload.file_size,
      summary: payload.summary,
      uploaded_by: payload.uploaded_by,
      data_url: publicUrl,
    }),
  });
  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(err.error || 'Failed to upload document');
  }
  return (await res.json()) as GovernanceDocument;
}

export async function createQAPost(payload: {
  question: string;
  asked_by: string;
  ward: number;
}): Promise<QAPost> {
  const res = await fetch('/api/qa', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(err.error || 'Failed to post question');
  }
  return (await res.json()) as QAPost;
}

export async function answerQAPost(
  id: string,
  officialAnswer: string,
  answeredBy: string,
  role: UserRole
): Promise<QAPost> {
  const res = await fetch(`/api/qa/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      'x-user-role': role,
    },
    body: JSON.stringify({ official_answer: officialAnswer, answered_by: answeredBy }),
  });
  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(err.error || 'Failed to publish official answer');
  }
  return (await res.json()) as QAPost;
}
