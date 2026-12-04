import React, { useMemo, useState } from 'react';
import { AlertTriangle, Bot, Send, User } from 'lucide-react';
import { Translations } from '../i18n/translations';
import { AIMessage, Complaint, Household, Language } from '../types';

interface AIAuditorViewProps {
  t: Translations;
  language: Language;
  households: Household[];
  complaints: Complaint[];
}

export const AIAuditorView: React.FC<AIAuditorViewProps> = ({
  t,
  language,
  households,
  complaints,
}) => {
  const pendingComplaints = useMemo(
    () => complaints.filter((c) => c.status === 'Pending Review'),
    [complaints]
  );

  const [messages, setMessages] = useState<AIMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content:
        language === 'ta'
          ? `வணக்கம்! AquaNiti AI திட்டம் & புகார் தணிக்கையாளர் தயாராக உள்ளது. ${households.length} குடும்பங்கள் மற்றும் ${pendingComplaints.length} நிலுவையில் உள்ள குடிமக்கள் புகார்கள் இணைக்கப்பட்டுள்ளன. எந்த வீட்டு எண் (எ.கா. HH-04) அல்லது வார்டு பற்றி கேளுங்கள்.`
          : language === 'hi'
            ? `नमस्ते! AquaNiti AI मिशन एवं शिकायत ऑडिटर तैयार है। ${households.length} परिवार और ${pendingComplaints.length} लंबित नागरिक शिकायतें जुड़ी हुई हैं। किसी भी मकान आईडी (जैसे HH-04) या वार्ड के बारे में पूछें।`
            : `AquaNiti AI Mission & Complaint Auditor is connected to all ${households.length} household records, 5 core schemes, and ${pendingComplaints.length} pending citizen complaints. Ask for any House ID audit (e.g. HH-04, HH-10), Ward compliance summary, or pending grievance escalation.`,
      timestamp: new Date().toLocaleTimeString(),
    },
  ]);

  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const quickPrompts = [
    {
      label: t.aiQuickAuditWard,
      prompt:
        language === 'ta'
          ? 'அனைத்து 25 குடும்பங்களின் ஒட்டுமொத்த நிலை அறிக்கையை வழங்கி, நிலுவையில் உள்ள அனைத்து குடிமக்கள் புகார்களையும் பட்டியலிடவும்.'
          : language === 'hi'
            ? 'सभी 25 परिवारों की समग्र स्थिति रिपोर्ट दें और सभी लंबित नागरिक शिकायतों को स्पष्ट रूप से सूचीबद्ध करें।'
            : 'Generate a full community water and sanitation status audit across all 25 households and explicitly highlight every pending citizen complaint.',
    },
    {
      label: t.aiQuickComplaints,
      prompt:
        language === 'ta'
          ? 'நிலுவையில் உள்ள அனைத்து குடிமக்கள் தரவு புகார்களையும் வீட்டு எண், உரிமையாளர் பெயர் மற்றும் புலத்துடன் விவரிக்கவும்.'
          : language === 'hi'
            ? 'सभी लंबित नागरिक शिकायतों की मकान आईडी, स्वामी का नाम और विवादित क्षेत्र सहित विस्तृत सूची दिखाएं।'
            : 'List and escalate all Pending Review citizen data correction complaints with House ID, Owner Name, disputed field, and urgency.',
    },
    {
      label: t.aiQuickHH04,
      prompt:
        language === 'ta'
          ? 'HH-04 குடும்பத்தின் அனைத்து வசதிகள், 55 LPCD தேவை, தகுதியான திட்டங்கள் மற்றும் நிலுவைப் புகாரை தணிக்கை செய்யவும்.'
          : language === 'hi'
            ? 'HH-04 परिवार की सुविधाओं, 55 LPCD मांग, पात्र योजनाओं और लंबित शिकायत का पूर्ण ऑडिट करें।'
            : 'Audit household HH-04 across all 5 government schemes, calculate 55 LPCD daily water demand, list missing facilities, and flag any pending complaint.',
    },
    {
      label: t.aiQuickHH10,
      prompt:
        language === 'ta'
          ? 'HH-10 குடும்பத்திற்கு என்ன வசதிகள் இல்லை மற்றும் எந்த 5 திட்டங்களில் தகுதி பெறுகிறது என்பதை விளக்கவும்.'
          : language === 'hi'
            ? 'HH-10 परिवार में कौन-सी सुविधाएं कम हैं और वह किन 5 सरकारी योजनाओं के लिए पात्र है?'
            : 'Match household HH-10 against all 5 core schemes, calculate 55 LPCD water requirement, and list exact missing infrastructure.',
    },
  ];

  const sendPrompt = async (promptText: string) => {
    if (!promptText.trim() || loading) return;
    setErrorMsg(null);

    const userMsg: AIMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: promptText.trim(),
      timestamp: new Date().toLocaleTimeString(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/ai/audit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: promptText.trim(),
          language,
          households,
          complaints,
        }),
      });
      const data = (await res.json()) as { text?: string; error?: string };
      if (!res.ok || !data.text) {
        throw new Error(data.error || 'AI Mission Auditor request failed.');
      }

      const botMsg: AIMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        content: data.text,
        timestamp: new Date().toLocaleTimeString(),
      };
      setMessages((prev) => [...prev, botMsg]);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'AI service error.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Live Escalation Strip */}
      <section className="rounded-2xl border border-amber-300/70 dark:border-amber-800/70 bg-amber-50/70 dark:bg-amber-950/30 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-700 dark:text-amber-300 shrink-0 mt-0.5" />
          <div>
            <h2 className="font-display text-sm sm:text-base font-bold text-amber-950 dark:text-amber-100">
              {t.aiTitle}
            </h2>
            <p className="text-xs text-amber-900/80 dark:text-amber-200/80 mt-0.5">
              {t.aiSubtitle}
            </p>
          </div>
        </div>
        <div className="text-xs font-mono-tabular font-semibold text-amber-900 dark:text-amber-200 shrink-0">
          {pendingComplaints.length} {t.statusPendingReview}:{' '}
          {pendingComplaints.map((c) => c.house_id).join(', ') || 'None'}
        </div>
      </section>

      {/* Quick Audit Action Chips */}
      <div className="flex flex-wrap gap-2">
        {quickPrompts.map((item) => (
          <button
            key={item.label}
            type="button"
            disabled={loading}
            onClick={() => sendPrompt(item.prompt)}
            className="min-h-[40px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-cyan-50 dark:hover:bg-cyan-950/40 text-xs font-semibold text-slate-800 dark:text-slate-200 px-3.5 py-2 transition-colors whitespace-nowrap"
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Chat Conversation Viewport */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col h-[520px]">
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex items-start gap-3 ${
                msg.role === 'user' ? 'flex-row-reverse' : ''
              }`}
            >
              <div
                className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                  msg.role === 'user'
                    ? 'bg-cyan-700 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-cyan-700 dark:text-cyan-400'
                }`}
              >
                {msg.role === 'user' ? (
                  <User className="w-4 h-4" />
                ) : (
                  <Bot className="w-4 h-4" />
                )}
              </div>

              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-xs sm:text-sm leading-relaxed whitespace-pre-wrap ${
                  msg.role === 'user'
                    ? 'bg-cyan-700 text-white'
                    : 'bg-slate-50 dark:bg-slate-800/80 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700'
                }`}
              >
                {msg.content}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 pl-11">
              <span>Auditing 25 households &amp; 5 schemes...</span>
            </div>
          )}

          {errorMsg && (
            <div className="rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-xs text-red-700 dark:text-red-300">
              {errorMsg}
            </div>
          )}
        </div>

        {/* Prompt Input Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendPrompt(input);
          }}
          className="p-3 sm:p-4 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2.5"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t.aiInputPlaceholder}
            className="flex-1 min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-600"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="min-h-[44px] rounded-xl bg-cyan-700 hover:bg-cyan-800 text-white text-xs sm:text-sm font-semibold px-4 inline-flex items-center gap-2 transition-colors disabled:opacity-60 whitespace-nowrap"
          >
            <Send className="w-4 h-4 shrink-0" />
            <span>{t.aiSendBtn}</span>
          </button>
        </form>
      </section>
    </div>
  );
};
