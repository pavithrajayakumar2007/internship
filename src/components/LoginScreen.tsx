import React, { useState } from 'react';
import { Droplets, ShieldCheck, User, Moon, Sun, Globe, ArrowRight } from 'lucide-react';
import { LANGUAGE_LABELS, Translations } from '../i18n/translations';
import { DisputedField, Household, Language, UserRole } from '../types';
import { ComplaintFormPanel } from './ComplaintFormPanel';
import { GlobalAlertBanner } from './GlobalAlertBanner';

interface LoginScreenProps {
  t: Translations;
  language: Language;
  onChangeLanguage: (lang: Language) => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  households: Household[];
  onLogin: (params: {
    email: string;
    password: string;
    role: UserRole;
    isDemo?: boolean;
  }) => Promise<void>;
  onSubmitComplaint: (payload: {
    house_id: string;
    owner_name: string;
    disputed_field: DisputedField;
    description: string;
    submitted_by: string;
  }) => Promise<void>;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({
  t,
  language,
  onChangeLanguage,
  darkMode,
  onToggleDarkMode,
  households,
  onLogin,
  onSubmitComplaint,
}) => {
  const [roleTab, setRoleTab] = useState<UserRole>('citizen');
  const [email, setEmail] = useState('citizen@aquaniti.org');
  const [password, setPassword] = useState('aquaniti2026');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [heroError, setHeroError] = useState(false);

  const handleTabSwitch = (nextRole: UserRole) => {
    setRoleTab(nextRole);
    setError(null);
    setEmail(
      nextRole === 'official'
        ? 'official@aquaniti.org'
        : 'citizen@aquaniti.org'
    );
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await onLogin({ email, password, role: roleTab, isDemo: false });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async (role: UserRole) => {
    setError(null);
    setLoading(true);
    try {
      await onLogin({
        email:
          role === 'official'
            ? 'official@aquaniti.org'
            : 'citizen@aquaniti.org',
        password: '',
        role,
        isDemo: true,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Demo login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F8FA] dark:bg-[#0B1120] text-slate-900 dark:text-slate-100 flex flex-col">
      <GlobalAlertBanner t={t} isAuthenticated={false} />
      {/* Compact Top Utility Header */}
      <header className="sticky top-0 z-30 h-14 border-b border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="w-8 h-8 rounded-lg bg-cyan-700 text-white flex items-center justify-center">
              <Droplets className="w-4 h-4" />
            </div>
            <span className="font-display font-bold text-base sm:text-lg tracking-tight whitespace-nowrap">
              {t.appTitle}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="flex items-center rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-0.5">
              <Globe className="w-3.5 h-3.5 text-slate-500 ml-1.5 mr-1 hidden sm:block" />
              {(['en', 'ta', 'hi'] as Language[]).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => onChangeLanguage(lang)}
                  className={`px-2 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap min-h-[32px] ${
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
              onClick={onToggleDarkMode}
              aria-label="Toggle color theme"
              className="min-h-[40px] min-w-[40px] rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Grid */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-10">
        {/* Hero Visual Banner */}
        <div className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 mb-6 sm:mb-8 min-h-[180px] sm:min-h-[220px] flex items-end">
          {!heroError ? (
            <img
              src="/src/assets/images/hero_water_governance_1796394782846.jpg"
              alt="Sustainable community water tower and rainwater recharge pond"
              referrerPolicy="no-referrer"
              onError={() => setHeroError(true)}
              className="absolute inset-0 w-full h-full object-cover"
            />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-cyan-900 via-teal-800 to-slate-900" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/55 to-slate-950/20" />
          <div className="relative z-10 p-5 sm:p-8 max-w-3xl text-white">
            <p className="text-xs sm:text-sm font-medium text-cyan-300 mb-1.5">
              {LANGUAGE_LABELS[language]} · 5 Core Water Missions · 25 Household Survey Records
            </p>
            <h1 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-balance">
              {t.loginTitle}
            </h1>
            <p className="mt-2 text-sm sm:text-base text-slate-200 max-w-2xl">
              {t.loginSubtitle}
            </p>
          </div>
        </div>

        {/* 2-Column Split: Auth Card + Login-Page Citizen Complaint Box */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Citizen / Official Login & One-Tap Demo */}
          <section className="lg:col-span-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6">
            {/* Role Mode Segmented Tabs */}
            <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 mb-5">
              <button
                type="button"
                onClick={() => handleTabSwitch('citizen')}
                className={`min-h-[44px] rounded-lg px-3 py-2 text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap ${
                  roleTab === 'citizen'
                    ? 'bg-white dark:bg-slate-900 text-cyan-700 dark:text-cyan-400 shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <User className="w-4 h-4 shrink-0" />
                <span>{t.citizenTab}</span>
              </button>
              <button
                type="button"
                onClick={() => handleTabSwitch('official')}
                className={`min-h-[44px] rounded-lg px-3 py-2 text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap ${
                  roleTab === 'official'
                    ? 'bg-white dark:bg-slate-900 text-cyan-700 dark:text-cyan-400 shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>{t.officialTab}</span>
              </button>
            </div>

            <form onSubmit={handleSignIn} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  {t.emailLabel}
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-600"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  {t.passwordLabel}
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-600"
                />
              </div>

              {error && (
                <div className="rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 px-3 py-2 text-xs text-red-700 dark:text-red-300">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full min-h-[46px] rounded-xl bg-cyan-700 hover:bg-cyan-800 text-white font-semibold text-sm px-4 py-2.5 inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-60 whitespace-nowrap"
              >
                <span>{t.signInBtn}</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>
            </form>

            {/* Instant One-Tap Demo Buttons */}
            <div className="mt-6 pt-5 border-t border-slate-200 dark:border-slate-800">
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">
                {t.demoHint}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => handleDemoLogin('citizen')}
                  className="min-h-[44px] rounded-xl border border-cyan-700/30 dark:border-cyan-500/40 bg-cyan-50 dark:bg-cyan-950/40 hover:bg-cyan-100 dark:hover:bg-cyan-900/50 text-cyan-800 dark:text-cyan-200 text-xs sm:text-sm font-semibold px-3 py-2.5 inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
                >
                  <User className="w-4 h-4 shrink-0" />
                  <span>{t.demoCitizenBtn}</span>
                </button>
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => handleDemoLogin('official')}
                  className="min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-900 dark:bg-slate-100 hover:bg-slate-800 dark:hover:bg-white text-white dark:text-slate-900 text-xs sm:text-sm font-semibold px-3 py-2.5 inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
                >
                  <ShieldCheck className="w-4 h-4 shrink-0" />
                  <span>{t.demoOfficialBtn}</span>
                </button>
              </div>
            </div>
          </section>

          {/* Right Column: Login-Page Data Correction Complaint Box */}
          <section className="lg:col-span-6">
            <ComplaintFormPanel
              t={t}
              households={households}
              onSubmitComplaint={onSubmitComplaint}
            />
          </section>
        </div>
      </main>
    </div>
  );
};
