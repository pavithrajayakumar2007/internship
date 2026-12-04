import React, { useEffect, useState } from 'react';
import {
  Activity,
  Bot,
  ClipboardList,
  Droplets,
  FileText,
  Globe,
  LayoutDashboard,
  LogOut,
  Moon,
  Sun,
} from 'lucide-react';
import { AIAuditorView } from './components/AIAuditorView';
import { DocsAndQAView } from './components/DocsAndQAView';
import { GlobalAlertBanner } from './components/GlobalAlertBanner';
import { HomeDashboard } from './components/HomeDashboard';
import { LiveMonitorView } from './components/LiveMonitorView';
import { LoginScreen } from './components/LoginScreen';
import { RegistryView } from './components/RegistryView';
import { WaterMonitorProvider } from './context/WaterMonitorContext';
import { SEED_COMPLAINTS, SEED_DOCUMENTS, SEED_HOUSEHOLDS, SEED_QA_POSTS } from './data/seedData';
import { TRANSLATIONS } from './i18n/translations';
import {
  answerQAPost,
  createQAPost,
  fetchInitialState,
  loadSavedSession,
  signInUser,
  signOutUser,
  submitComplaintRecord,
  updateComplaintStatus,
  uploadGovernanceDocument,
  upsertHouseholdRecord,
} from './lib/dataService';
import {
  Complaint,
  DisputedField,
  GovernanceDocument,
  Household,
  Language,
  QAPost,
  UserRole,
  UserSession,
} from './types';

type ActiveTab = 'home' | 'monitor' | 'registry' | 'docs' | 'ai';

function AquaNitiShell() {
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem('aquaniti_theme') === 'dark';
    } catch {
      return false;
    }
  });

  const [language, setLanguage] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem('aquaniti_lang');
      if (saved === 'ta' || saved === 'hi' || saved === 'en') return saved;
    } catch {
      // ignore
    }
    return 'en';
  });

  const [session, setSession] = useState<UserSession | null>(() => loadSavedSession());
  const [activeTab, setActiveTab] = useState<ActiveTab>('home');

  const [households, setHouseholds] = useState<Household[]>(SEED_HOUSEHOLDS);
  const [complaints, setComplaints] = useState<Complaint[]>(SEED_COMPLAINTS);
  const [documents, setDocuments] = useState<GovernanceDocument[]>(SEED_DOCUMENTS);
  const [qaPosts, setQaPosts] = useState<QAPost[]>(SEED_QA_POSTS);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    try {
      localStorage.setItem('aquaniti_theme', darkMode ? 'dark' : 'light');
    } catch {
      // ignore
    }
  }, [darkMode]);

  useEffect(() => {
    try {
      localStorage.setItem('aquaniti_lang', language);
    } catch {
      // ignore
    }
  }, [language]);

  useEffect(() => {
    fetchInitialState().then((state) => {
      setHouseholds(state.households);
      setComplaints(state.complaints);
      setDocuments(state.documents);
      setQaPosts(state.qaPosts);
    });
  }, []);

  const t = TRANSLATIONS[language];

  const handleLogin = async (params: {
    email: string;
    password: string;
    role: UserRole;
    isDemo?: boolean;
  }) => {
    const loggedIn = await signInUser(params);
    setSession(loggedIn);
    setActiveTab('home');
  };

  const handleLogout = async () => {
    await signOutUser();
    setSession(null);
  };

  const handleSubmitComplaint = async (payload: {
    house_id: string;
    owner_name: string;
    disputed_field: DisputedField;
    description: string;
    submitted_by: string;
  }) => {
    const created = await submitComplaintRecord(payload);
    setComplaints((prev) => [created, ...prev]);
    setHouseholds((prev) =>
      prev.map((h) =>
        h.house_id === created.house_id
          ? { ...h, complaint_status: 'Pending Review', updated_at: new Date().toISOString() }
          : h
      )
    );
  };

  const handleResolveComplaint = async (
    id: string,
    status: 'Pending Review' | 'Resolved',
    adminNote?: string
  ) => {
    if (!session) return;
    const updated = await updateComplaintStatus(id, status, session.role, adminNote);
    const nextComplaints = complaints.map((c) => (c.id === id ? updated : c));
    setComplaints(nextComplaints);
    const hasPendingForHouse = nextComplaints.some(
      (c) => c.house_id === updated.house_id && c.status === 'Pending Review'
    );
    setHouseholds((prev) =>
      prev.map((h) =>
        h.house_id === updated.house_id
          ? {
              ...h,
              complaint_status: hasPendingForHouse ? 'Pending Review' : 'Resolved',
              updated_at: new Date().toISOString(),
            }
          : h
      )
    );
  };

  const handleSaveHousehold = async (household: Household, isNew: boolean) => {
    if (!session) return;
    const saved = await upsertHouseholdRecord(household, isNew, session.role);
    setHouseholds((prev) =>
      isNew
        ? [...prev, saved]
        : prev.map((h) => (h.house_id === saved.house_id ? saved : h))
    );
  };

  const handleUploadDocument = async (payload: {
    title: string;
    scheme_code: string;
    file_name: string;
    file_type: 'PDF' | 'Image' | 'Guideline';
    file_size: string;
    summary: string;
    uploaded_by: string;
    data_url?: string;
    rawFile?: File;
  }) => {
    if (!session) return;
    const uploaded = await uploadGovernanceDocument(payload, session.role);
    setDocuments((prev) => [uploaded, ...prev]);
  };

  const handlePostQuestion = async (payload: {
    question: string;
    asked_by: string;
    ward: number;
  }) => {
    const post = await createQAPost(payload);
    setQaPosts((prev) => [post, ...prev]);
  };

  const handlePublishAnswer = async (id: string, officialAnswer: string) => {
    if (!session) return;
    const updated = await answerQAPost(id, officialAnswer, session.displayName, session.role);
    setQaPosts((prev) => prev.map((p) => (p.id === id ? updated : p)));
  };

  if (!session) {
    return (
      <LoginScreen
        t={t}
        language={language}
        onChangeLanguage={setLanguage}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((d) => !d)}
        households={households}
        onLogin={handleLogin}
        onSubmitComplaint={handleSubmitComplaint}
      />
    );
  }

  // Exact navigation order: Overview -> Live Monitor -> Registry -> Docs & Q&A -> AI Auditor
  const navItems: Array<{ id: ActiveTab; label: string; icon: React.ReactNode }> = [
    { id: 'home', label: t.navHome, icon: <LayoutDashboard className="w-5 h-5" /> },
    { id: 'monitor', label: t.navMonitor, icon: <Activity className="w-5 h-5" /> },
    { id: 'registry', label: t.navRegistry, icon: <ClipboardList className="w-5 h-5" /> },
    { id: 'docs', label: t.navDocs, icon: <FileText className="w-5 h-5" /> },
    { id: 'ai', label: t.navAI, icon: <Bot className="w-5 h-5" /> },
  ];

  return (
    <div className="min-h-screen bg-[#F6F8FA] dark:bg-[#0B1120] text-slate-900 dark:text-slate-100 flex flex-col pb-20 lg:pb-8">
      {/* Global Top Warning Banner (visible across all pages when alert active) */}
      <GlobalAlertBanner
        t={t}
        isAuthenticated={true}
        onInspectMonitor={() => setActiveTab('monitor')}
      />

      {/* Compact Sticky Top Bar (56px) */}
      <header className="no-print sticky top-0 z-30 h-14 border-b border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto h-full px-3 sm:px-6 flex items-center justify-between gap-4">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('home')}
            className="flex items-center gap-2 shrink-0 whitespace-nowrap"
          >
            <div className="w-8 h-8 rounded-lg bg-cyan-700 text-white flex items-center justify-center">
              <Droplets className="w-4 h-4" />
            </div>
            <span className="font-display font-bold text-base sm:text-lg tracking-tight">
              {t.appTitle}
            </span>
          </button>

          {/* Zone 2: Desktop Navigation Links (Overview -> Live Monitor -> Registry -> Docs & Q&A -> AI Auditor) */}
          <nav className="hidden lg:flex items-center gap-6 text-sm font-medium">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                  activeTab === item.id
                    ? 'border-cyan-700 text-cyan-700 dark:border-cyan-400 dark:text-cyan-400 font-semibold'
                    : 'border-transparent text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Zone 3: Language + Theme + Role/Logout */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <div className="flex items-center rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-0.5">
              <Globe className="w-3.5 h-3.5 text-slate-500 ml-1.5 mr-1 hidden sm:block" />
              {(['en', 'ta', 'hi'] as Language[]).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setLanguage(lang)}
                  className={`px-1.5 sm:px-2 py-1 text-[11px] sm:text-xs font-medium rounded-md transition-colors whitespace-nowrap min-h-[30px] ${
                    language === lang
                      ? 'bg-cyan-700 text-white'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {lang === 'en' ? 'EN' : lang === 'ta' ? 'தமிழ்' : 'हिन्दी'}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setDarkMode((d) => !d)}
              aria-label="Toggle color theme"
              className="min-h-[38px] min-w-[38px] rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={handleLogout}
              title={t.logoutBtn}
              className="min-h-[38px] rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 px-2.5 text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <span className="hidden sm:inline">
                {session.role === 'official' ? t.roleOfficial : t.roleCitizen}
              </span>
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-5 sm:py-7">
        {activeTab === 'home' && (
          <HomeDashboard
            t={t}
            role={session.role}
            userEmail={session.email}
            households={households}
            complaints={complaints}
            onNavigateTab={setActiveTab}
            onSubmitComplaint={handleSubmitComplaint}
          />
        )}

        {activeTab === 'monitor' && <LiveMonitorView t={t} />}

        {activeTab === 'registry' && (
          <RegistryView
            t={t}
            role={session.role}
            userEmail={session.email}
            households={households}
            complaints={complaints}
            onSaveHousehold={handleSaveHousehold}
            onSubmitComplaint={handleSubmitComplaint}
            onResolveComplaint={handleResolveComplaint}
          />
        )}

        {activeTab === 'docs' && (
          <DocsAndQAView
            t={t}
            language={language}
            role={session.role}
            userDisplayName={session.displayName}
            documents={documents}
            qaPosts={qaPosts}
            onUploadDocument={handleUploadDocument}
            onPostQuestion={handlePostQuestion}
            onPublishAnswer={handlePublishAnswer}
          />
        )}

        {activeTab === 'ai' && (
          <AIAuditorView
            t={t}
            language={language}
            households={households}
            complaints={complaints}
          />
        )}
      </main>

      {/* Mobile Bottom Tab Bar (5 tabs in exact order) */}
      <nav
        aria-label="Mobile primary navigation"
        className="no-print lg:hidden fixed bottom-0 left-0 right-0 z-40 h-15 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 grid grid-cols-5 items-center"
      >
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`h-full min-h-[44px] flex flex-col items-center justify-center gap-0.5 transition-colors px-1 ${
                isActive
                  ? 'text-cyan-700 dark:text-cyan-400 font-semibold'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              {item.icon}
              <span className="text-[10px] leading-none truncate max-w-[68px]">
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}

export default function App() {
  return (
    <WaterMonitorProvider>
      <AquaNitiShell />
    </WaterMonitorProvider>
  );
}
