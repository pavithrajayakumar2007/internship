import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import dotenv from 'dotenv';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import {
  CORE_SCHEMES,
  SEED_COMPLAINTS,
  SEED_DOCUMENTS,
  SEED_HOUSEHOLDS,
  SEED_QA_POSTS,
} from './src/data/seedData';
import type {
  Complaint,
  GovernanceDocument,
  Household,
  Language,
  QAPost,
  UserRole,
} from './src/types';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, '.data');
const STORE_FILE = path.join(DATA_DIR, 'aquaniti-store.json');

interface StoreState {
  households: Household[];
  complaints: Complaint[];
  documents: GovernanceDocument[];
  qaPosts: QAPost[];
}

function loadStore(): StoreState {
  try {
    if (fs.existsSync(STORE_FILE)) {
      const raw = fs.readFileSync(STORE_FILE, 'utf-8');
      const parsed = JSON.parse(raw) as Partial<StoreState>;
      if (Array.isArray(parsed.households) && parsed.households.length > 0) {
        return {
          households: parsed.households,
          complaints: Array.isArray(parsed.complaints) ? parsed.complaints : [...SEED_COMPLAINTS],
          documents: Array.isArray(parsed.documents) ? parsed.documents : [...SEED_DOCUMENTS],
          qaPosts: Array.isArray(parsed.qaPosts) ? parsed.qaPosts : [...SEED_QA_POSTS],
        };
      }
    }
  } catch (err) {
    console.warn('Initializing fresh seed store:', err);
  }
  return {
    households: [...SEED_HOUSEHOLDS],
    complaints: [...SEED_COMPLAINTS],
    documents: [...SEED_DOCUMENTS],
    qaPosts: [...SEED_QA_POSTS],
  };
}

function saveStore(state: StoreState): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(STORE_FILE, JSON.stringify(state, null, 2), 'utf-8');
  } catch (err) {
    console.error('Failed to persist local store:', err);
  }
}

let store: StoreState = loadStore();

function getRoleFromHeader(req: express.Request): UserRole {
  const roleHeader = req.header('x-user-role');
  return roleHeader === 'official' ? 'official' : 'citizen';
}

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error(
      'GEMINI_API_KEY is not configured. Please add your Gemini API key in Settings > Secrets.'
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '10mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, householdsCount: store.households.length });
  });

  app.get('/api/state', (_req, res) => {
    res.json(store);
  });

  app.post('/api/households', (req, res) => {
    if (getRoleFromHeader(req) !== 'official') {
      return res.status(403).json({ error: 'Only Official (Admin) accounts can add households.' });
    }
    const body = req.body as Partial<Household>;
    if (!body.house_id || !body.owner_name || !body.address) {
      return res.status(400).json({ error: 'house_id, owner_name, and address are required.' });
    }
    const exists = store.households.some(
      (h) => h.house_id.toUpperCase() === body.house_id!.trim().toUpperCase()
    );
    if (exists) {
      return res.status(409).json({ error: `Household ${body.house_id} already exists.` });
    }
    const created: Household = {
      house_id: body.house_id.trim().toUpperCase(),
      owner_name: body.owner_name.trim(),
      address: body.address.trim(),
      ward: Number(body.ward) || 1,
      family_members: Math.max(1, Number(body.family_members) || 4),
      tap_connection_jjm: body.tap_connection_jjm || 'Not Connected',
      toilet_facility_sbm: body.toilet_facility_sbm || 'None',
      rainwater_harvesting: body.rainwater_harvesting || 'Not Installed',
      drainage_system: body.drainage_system || 'Open',
      water_quality_status: body.water_quality_status || 'Needs Testing',
      complaint_status: 'None',
      updated_at: new Date().toISOString(),
    };
    store.households = [...store.households, created];
    saveStore(store);
    return res.status(201).json(created);
  });

  app.put('/api/households/:houseId', (req, res) => {
    if (getRoleFromHeader(req) !== 'official') {
      return res.status(403).json({ error: 'Only Official (Admin) accounts can edit households.' });
    }
    const targetId = req.params.houseId.toUpperCase();
    const idx = store.households.findIndex((h) => h.house_id.toUpperCase() === targetId);
    if (idx === -1) {
      return res.status(404).json({ error: 'Household not found.' });
    }
    const existing = store.households[idx];
    const patch = req.body as Partial<Household>;
    const updated: Household = {
      ...existing,
      ...patch,
      house_id: existing.house_id,
      family_members: Math.max(1, Number(patch.family_members ?? existing.family_members)),
      ward: Math.min(5, Math.max(1, Number(patch.ward ?? existing.ward))),
      updated_at: new Date().toISOString(),
    };
    store.households = store.households.map((h, i) => (i === idx ? updated : h));
    saveStore(store);
    return res.json(updated);
  });

  app.post('/api/complaints', (req, res) => {
    const body = req.body as Partial<Complaint>;
    if (!body.house_id || !body.disputed_field || !body.description) {
      return res.status(400).json({ error: 'house_id, disputed_field, and description are required.' });
    }
    const normalizedId = body.house_id.trim().toUpperCase();
    const matchedHousehold = store.households.find(
      (h) => h.house_id.toUpperCase() === normalizedId
    );
    const resolvedOwner =
      body.owner_name?.trim() || matchedHousehold?.owner_name || 'Resident Homeowner';

    const newComplaint: Complaint = {
      id: `CMP-${100 + store.complaints.length + 1}`,
      house_id: matchedHousehold ? matchedHousehold.house_id : normalizedId,
      owner_name: resolvedOwner,
      disputed_field: body.disputed_field,
      description: body.description.trim(),
      submitted_by: body.submitted_by?.trim() || 'citizen@aquaniti.org',
      status: 'Pending Review',
      created_at: new Date().toISOString(),
    };

    store.complaints = [newComplaint, ...store.complaints];
    if (matchedHousehold) {
      store.households = store.households.map((h) =>
        h.house_id === matchedHousehold.house_id
          ? { ...h, complaint_status: 'Pending Review', updated_at: new Date().toISOString() }
          : h
      );
    }
    saveStore(store);
    return res.status(201).json(newComplaint);
  });

  app.patch('/api/complaints/:id', (req, res) => {
    if (getRoleFromHeader(req) !== 'official') {
      return res.status(403).json({ error: 'Only Official (Admin) accounts can resolve complaints.' });
    }
    const { id } = req.params;
    const { status, admin_note } = req.body as {
      status: 'Pending Review' | 'Resolved';
      admin_note?: string;
    };
    const idx = store.complaints.findIndex((c) => c.id === id);
    if (idx === -1) {
      return res.status(404).json({ error: 'Complaint not found.' });
    }
    const target = store.complaints[idx];
    const updated: Complaint = {
      ...target,
      status: status === 'Resolved' ? 'Resolved' : 'Pending Review',
      admin_note: admin_note ?? target.admin_note,
      resolved_at: status === 'Resolved' ? new Date().toISOString() : undefined,
    };
    store.complaints = store.complaints.map((c, i) => (i === idx ? updated : c));

    // Sync household complaint_status based on whether any pending complaints remain for this house_id
    const hasPendingForHouse = store.complaints.some(
      (c) => c.house_id === target.house_id && c.status === 'Pending Review'
    );
    store.households = store.households.map((h) =>
      h.house_id === target.house_id
        ? {
            ...h,
            complaint_status: hasPendingForHouse ? 'Pending Review' : 'Resolved',
            updated_at: new Date().toISOString(),
          }
        : h
    );
    saveStore(store);
    return res.json(updated);
  });

  app.post('/api/documents', (req, res) => {
    if (getRoleFromHeader(req) !== 'official') {
      return res.status(403).json({ error: 'Only Official (Admin) accounts can upload documents.' });
    }
    const body = req.body as Partial<GovernanceDocument>;
    if (!body.title || !body.file_name) {
      return res.status(400).json({ error: 'Document title and file_name are required.' });
    }
    const newDoc: GovernanceDocument = {
      id: `DOC-${String(store.documents.length + 1).padStart(2, '0')}`,
      title: body.title.trim(),
      scheme_code: body.scheme_code || 'JJM 2.0',
      file_name: body.file_name,
      file_type: body.file_type || 'PDF',
      file_size: body.file_size || '1.0 MB',
      uploaded_by: body.uploaded_by || 'Official Water Governance Desk',
      uploaded_at: new Date().toISOString(),
      summary: body.summary?.trim() || 'Uploaded official governance reference.',
      data_url: body.data_url,
    };
    store.documents = [newDoc, ...store.documents];
    saveStore(store);
    return res.status(201).json(newDoc);
  });

  app.post('/api/qa', (req, res) => {
    const body = req.body as Partial<QAPost>;
    if (!body.question?.trim()) {
      return res.status(400).json({ error: 'Question text is required.' });
    }
    const newPost: QAPost = {
      id: `QA-${String(store.qaPosts.length + 1).padStart(2, '0')}`,
      question: body.question.trim(),
      asked_by: body.asked_by?.trim() || 'Citizen Resident',
      ward: Math.min(5, Math.max(1, Number(body.ward) || 1)),
      created_at: new Date().toISOString(),
    };
    store.qaPosts = [newPost, ...store.qaPosts];
    saveStore(store);
    return res.status(201).json(newPost);
  });

  app.patch('/api/qa/:id', (req, res) => {
    if (getRoleFromHeader(req) !== 'official') {
      return res.status(403).json({ error: 'Only Official (Admin) accounts can publish official Q&A answers.' });
    }
    const { id } = req.params;
    const { official_answer, answered_by } = req.body as {
      official_answer?: string;
      answered_by?: string;
    };
    if (!official_answer?.trim()) {
      return res.status(400).json({ error: 'Answer text is required.' });
    }
    const idx = store.qaPosts.findIndex((p) => p.id === id);
    if (idx === -1) {
      return res.status(404).json({ error: 'Q&A post not found.' });
    }
    const updated: QAPost = {
      ...store.qaPosts[idx],
      official_answer: official_answer.trim(),
      answered_by: answered_by?.trim() || 'Official Water Governance Desk',
      answered_at: new Date().toISOString(),
    };
    store.qaPosts = store.qaPosts.map((p, i) => (i === idx ? updated : p));
    saveStore(store);
    return res.json(updated);
  });

  app.post('/api/ai/audit', async (req, res) => {
    try {
      const { prompt, language, households, complaints } = req.body as {
        prompt?: string;
        language?: Language;
        households?: Household[];
        complaints?: Complaint[];
      };

      if (!prompt?.trim()) {
        return res.status(400).json({ error: 'Prompt is required.' });
      }

      const activeLang: Language = language === 'ta' || language === 'hi' ? language : 'en';
      const langInstruction =
        activeLang === 'ta'
          ? 'Respond completely and fluently in Tamil (தமிழ்). Keep House IDs (e.g. HH-04) and scheme codes (JJM 2.0, SBM-G, JSA-CTR, AMRUT 2.0, Amrit Sarovar) clear.'
          : activeLang === 'hi'
            ? 'Respond completely and fluently in Hindi (हिन्दी). Keep House IDs (e.g. HH-04) and scheme codes (JJM 2.0, SBM-G, JSA-CTR, AMRUT 2.0, Amrit Sarovar) clear.'
            : 'Respond clearly and concisely in English using structured bullet points and headings.';

      const liveHouseholds = Array.isArray(households) && households.length > 0 ? households : store.households;
      const liveComplaints = Array.isArray(complaints) ? complaints : store.complaints;
      const pendingComplaints = liveComplaints.filter((c) => c.status === 'Pending Review');

      const systemInstruction = `You are the AquaNiti AI Mission & Complaint Auditor Agent for community water security and sanitation compliance.
You have direct access to the live household registry (${liveHouseholds.length} households), the 5 Government Water & Sanitation Schemes, and the Citizen Data Correction Complaint Log.

LANGUAGE REQUIREMENT:
${langInstruction}

5 CORE SCHEME RULES:
${JSON.stringify(
  CORE_SCHEMES.map((s) => ({
    code: s.code,
    title: s.title,
    targetStandard: s.targetStandard,
    eligibilityRules: s.eligibilityRules,
  }))
)}

MANDATORY AUDITOR CAPABILITIES:
1. Household Scheme Matching: When given any House ID (e.g., HH-04) or Owner Name or Ward number, inspect family_members (calculate daily drinking water requirement = family_members * 55 LPCD), tap_connection_jjm, toilet_facility_sbm, rainwater_harvesting, drainage_system, and water_quality_status against all 5 schemes. Explicitly list missing facilities, exact eligible schemes, and recommended remediation actions.
2. Complaint Tracking & Escalation: You MUST actively monitor the Citizen Complaint Log. Whenever generating a status summary, ward audit, grievance overview, or full report (or whenever relevant to the queried household), explicitly highlight EVERY Pending Review complaint—listing its Complaint ID, House ID, Owner Name, disputed field, and "Pending Review" status—so officials never overlook unresolved citizen grievances.
3. Accuracy: Base every count, percentage, House ID, and owner name strictly on the provided live dataset. Do not invent households or fake records.

LIVE HOUSEHOLD DATASET (${liveHouseholds.length} records):
${JSON.stringify(liveHouseholds)}

PENDING REVIEW CITIZEN COMPLAINTS (${pendingComplaints.length} unresolved):
${JSON.stringify(pendingComplaints)}

ALL COMPLAINTS LOG (${liveComplaints.length} total):
${JSON.stringify(liveComplaints)}`;

      const ai = getGeminiClient();
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt.trim(),
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

      const text = response.text;
      if (!text) {
        return res.status(502).json({ error: 'AI Auditor returned an empty response.' });
      }

      return res.json({ text, pendingCount: pendingComplaints.length });
    } catch (error) {
      console.error('AI Audit error:', error);
      const message =
        error instanceof Error ? error.message : 'Unable to reach AI Mission Auditor service.';
      return res.status(500).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`AquaNiti server listening on http://0.0.0.0:${port}`);
  });
}

startServer();
