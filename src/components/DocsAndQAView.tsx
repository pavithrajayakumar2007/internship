import React, { useState } from 'react';
import {
  CheckCircle2,
  Download,
  FileText,
  Image as ImageIcon,
  MessageSquare,
  Send,
  Upload,
} from 'lucide-react';
import { CORE_SCHEMES } from '../data/seedData';
import { Translations } from '../i18n/translations';
import {
  GovernanceDocument,
  Language,
  QAPost,
  SchemeRule,
  UserRole,
} from '../types';

interface DocsAndQAViewProps {
  t: Translations;
  language: Language;
  role: UserRole;
  userDisplayName: string;
  documents: GovernanceDocument[];
  qaPosts: QAPost[];
  onUploadDocument: (payload: {
    title: string;
    scheme_code: string;
    file_name: string;
    file_type: 'PDF' | 'Image' | 'Guideline';
    file_size: string;
    summary: string;
    uploaded_by: string;
    data_url?: string;
    rawFile?: File;
  }) => Promise<void>;
  onPostQuestion: (payload: {
    question: string;
    asked_by: string;
    ward: number;
  }) => Promise<void>;
  onPublishAnswer: (id: string, officialAnswer: string) => Promise<void>;
}

const SchemeVisual: React.FC<{ scheme: SchemeRule }> = ({ scheme }) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (scheme.imageUrl && !imgFailed) {
    return (
      <div className="h-36 w-full overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 mb-3 bg-slate-100 dark:bg-slate-800">
        <img
          src={scheme.imageUrl}
          alt={scheme.title}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  return (
    <div className="h-36 w-full rounded-xl border border-slate-200 dark:border-slate-800 mb-3 bg-gradient-to-br from-cyan-900/90 via-teal-800 to-slate-900 text-white p-4 flex flex-col justify-between">
      <div className="flex items-center justify-between">
        <span className="font-mono-tabular text-xs font-semibold text-cyan-200">
          {scheme.code}
        </span>
        <svg className="w-7 h-7 text-cyan-300/90" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
          <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
          <path d="M8 14a4 4 0 0 0 4 4" />
        </svg>
      </div>
      <p className="text-xs text-cyan-100/90 leading-snug">{scheme.sustainabilityTarget}</p>
    </div>
  );
};

export const DocsAndQAView: React.FC<DocsAndQAViewProps> = ({
  t,
  language,
  role,
  userDisplayName,
  documents,
  qaPosts,
  onUploadDocument,
  onPostQuestion,
  onPublishAnswer,
}) => {
  const [docTitle, setDocTitle] = useState('');
  const [docScheme, setDocScheme] = useState('JJM 2.0');
  const [docSummary, setDocSummary] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  const [questionText, setQuestionText] = useState('');
  const [questionWard, setQuestionWard] = useState(1);
  const [postingQuestion, setPostingQuestion] = useState(false);

  const [answerDrafts, setAnswerDrafts] = useState<Record<string, string>>({});
  const [answeringId, setAnsweringId] = useState<string | null>(null);

  const getSchemeTitle = (s: SchemeRule) =>
    language === 'ta' ? s.titleTa : language === 'hi' ? s.titleHi : s.title;
  const getSchemeTagline = (s: SchemeRule) =>
    language === 'ta' ? s.taglineTa : language === 'hi' ? s.taglineHi : s.tagline;
  const getSchemeRules = (s: SchemeRule) =>
    language === 'ta'
      ? s.eligibilityRulesTa
      : language === 'hi'
        ? s.eligibilityRulesHi
        : s.eligibilityRules;

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!docTitle.trim()) return;
    setUploading(true);
    try {
      let dataUrl: string | undefined;
      if (selectedFile) {
        dataUrl = await new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result || ''));
          reader.readAsDataURL(selectedFile);
        });
      }
      const isImage = selectedFile?.type.startsWith('image/');
      await onUploadDocument({
        title: docTitle.trim(),
        scheme_code: docScheme,
        file_name: selectedFile?.name || `${docScheme.replace(/\s+/g, '_')}_Circular.pdf`,
        file_type: isImage ? 'Image' : 'PDF',
        file_size: selectedFile
          ? `${Math.max(1, Math.round(selectedFile.size / 1024))} KB`
          : '420 KB',
        summary:
          docSummary.trim() ||
          'Uploaded official water and sanitation compliance record.',
        uploaded_by: userDisplayName,
        data_url: dataUrl,
        rawFile: selectedFile || undefined,
      });
      setDocTitle('');
      setDocSummary('');
      setSelectedFile(null);
    } finally {
      setUploading(false);
    }
  };

  const handlePostQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!questionText.trim()) return;
    setPostingQuestion(true);
    try {
      await onPostQuestion({
        question: questionText.trim(),
        asked_by: `${userDisplayName} (Ward ${questionWard})`,
        ward: questionWard,
      });
      setQuestionText('');
    } finally {
      setPostingQuestion(false);
    }
  };

  const handlePublishAnswer = async (id: string) => {
    const draft = answerDrafts[id]?.trim();
    if (!draft) return;
    setAnsweringId(id);
    try {
      await onPublishAnswer(id, draft);
      setAnswerDrafts((prev) => ({ ...prev, [id]: '' }));
    } finally {
      setAnsweringId(null);
    }
  };

  return (
    <div className="space-y-8">
      {/* 5 Core Government Schemes */}
      <section>
        <div className="mb-4">
          <h2 className="font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100">
            {t.schemesHeading}
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            Water Sufficient &amp; Sustainable Communities
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {CORE_SCHEMES.map((scheme) => (
            <article
              key={scheme.id}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-col"
            >
              <SchemeVisual scheme={scheme} />
              <div className="text-xs font-mono-tabular text-cyan-700 dark:text-cyan-400 font-semibold">
                {scheme.code} · {scheme.targetStandard}
              </div>
              <h3 className="mt-1 font-display text-base font-bold text-slate-900 dark:text-slate-100">
                {getSchemeTitle(scheme)}
              </h3>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                {getSchemeTagline(scheme)}
              </p>

              <ul className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                {getSchemeRules(scheme).map((rule, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-cyan-700 dark:text-cyan-400 font-mono-tabular font-bold shrink-0">
                      0{idx + 1}.
                    </span>
                    <span>{rule}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      {/* Official Documents Hub + Admin Uploader */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <h2 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100 mb-4">
            {t.docsHeading}
          </h2>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {documents.map((doc) => (
              <div key={doc.id} className="py-3.5 first:pt-0 last:pb-0 flex items-start justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-cyan-50 dark:bg-cyan-950/50 text-cyan-700 dark:text-cyan-400 flex items-center justify-center shrink-0">
                    {doc.file_type === 'Image' ? (
                      <ImageIcon className="w-5 h-5" />
                    ) : (
                      <FileText className="w-5 h-5" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {doc.title}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {doc.scheme_code} · {doc.file_name} · {doc.file_size}
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                      {doc.summary}
                    </p>
                  </div>
                </div>

                {doc.data_url ? (
                  <a
                    href={doc.data_url}
                    download={doc.file_name}
                    className="min-h-[40px] min-w-[40px] rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center text-slate-700 dark:text-slate-200 shrink-0"
                    title="Download attachment"
                  >
                    <Download className="w-4 h-4" />
                  </a>
                ) : (
                  <span className="text-xs font-mono-tabular text-slate-400 shrink-0 pt-1">
                    {doc.file_type}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Admin-Only Document Uploader */}
        <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <h3 className="font-display text-base font-bold text-slate-900 dark:text-slate-100 mb-3">
            {t.uploadDocTitle}
          </h3>
          {role === 'official' ? (
            <form onSubmit={handleUpload} className="space-y-3 text-sm">
              <input
                type="text"
                value={docTitle}
                onChange={(e) => setDocTitle(e.target.value)}
                placeholder="Document title (e.g. Ward 3 Pipeline Audit)"
                required
                className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 text-sm"
              />
              <select
                value={docScheme}
                onChange={(e) => setDocScheme(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 text-sm"
              >
                {CORE_SCHEMES.map((s) => (
                  <option key={s.id} value={s.code}>
                    {s.code}
                  </option>
                ))}
              </select>
              <textarea
                rows={2}
                value={docSummary}
                onChange={(e) => setDocSummary(e.target.value)}
                placeholder="Short summary of guidelines or circular..."
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
              />
              <label className="block rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-3 text-xs text-slate-600 dark:text-slate-300 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/60">
                <input
                  type="file"
                  accept=".pdf,image/*"
                  onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                  className="sr-only"
                />
                <span className="flex items-center gap-2">
                  <Upload className="w-4 h-4 text-cyan-700 dark:text-cyan-400" />
                  <span>
                    {selectedFile
                      ? `${selectedFile.name} (${Math.round(selectedFile.size / 1024)} KB)`
                      : 'Choose PDF or Image file (optional for quick record)'}
                  </span>
                </span>
              </label>
              <button
                type="submit"
                disabled={uploading}
                className="w-full min-h-[44px] rounded-xl bg-cyan-700 hover:bg-cyan-800 text-white text-sm font-semibold px-4 inline-flex items-center justify-center gap-2"
              >
                <Upload className="w-4 h-4" />
                <span>{uploading ? '...' : t.uploadDocBtn}</span>
              </button>
            </form>
          ) : (
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Document uploads to Supabase Storage are restricted to Official (Admin) accounts. Citizens can view and download all published circulars and blueprints.
            </p>
          )}
        </div>
      </section>

      {/* Citizen–Official Q&A Forum */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-5">
        <div className="flex items-center gap-2.5">
          <MessageSquare className="w-5 h-5 text-cyan-700 dark:text-cyan-400" />
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100">
            {t.qaHeading}
          </h2>
        </div>

        {/* Ask Question Form */}
        <form onSubmit={handlePostQuestion} className="flex flex-col sm:flex-row gap-3">
          <select
            value={questionWard}
            onChange={(e) => setQuestionWard(Number(e.target.value))}
            className="min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 text-sm sm:w-32"
          >
            {[1, 2, 3, 4, 5].map((w) => (
              <option key={w} value={w}>
                {t.wardLabel} {w}
              </option>
            ))}
          </select>
          <input
            type="text"
            value={questionText}
            onChange={(e) => setQuestionText(e.target.value)}
            placeholder={t.askQuestionPlaceholder}
            required
            className="flex-1 min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 text-sm"
          />
          <button
            type="submit"
            disabled={postingQuestion}
            className="min-h-[44px] rounded-xl bg-cyan-700 hover:bg-cyan-800 text-white text-xs sm:text-sm font-semibold px-4 inline-flex items-center justify-center gap-2 whitespace-nowrap"
          >
            <Send className="w-4 h-4" />
            <span>{t.postQuestionBtn}</span>
          </button>
        </form>

        {/* Q&A Thread List */}
        <div className="space-y-4">
          {qaPosts.map((post) => (
            <div
              key={post.id}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 p-4 space-y-3"
            >
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {post.asked_by} · {t.wardLabel} {post.ward}
                </p>
                <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {post.question}
                </p>
              </div>

              {post.official_answer ? (
                <div className="rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/70 dark:bg-emerald-950/30 p-3 text-xs sm:text-sm text-emerald-900 dark:text-emerald-100">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300 mb-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{post.answered_by || 'Official Response'}</span>
                  </div>
                  <p>{post.official_answer}</p>
                </div>
              ) : role === 'official' ? (
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={answerDrafts[post.id] || ''}
                    onChange={(e) =>
                      setAnswerDrafts((prev) => ({ ...prev, [post.id]: e.target.value }))
                    }
                    placeholder={t.postAnswerPlaceholder}
                    className="flex-1 min-h-[40px] rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-xs sm:text-sm"
                  />
                  <button
                    type="button"
                    disabled={answeringId === post.id}
                    onClick={() => handlePublishAnswer(post.id)}
                    className="min-h-[40px] rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-xs font-semibold px-4 whitespace-nowrap"
                  >
                    {t.submitAnswerBtn}
                  </button>
                </div>
              ) : (
                <p className="text-xs text-amber-700 dark:text-amber-300">
                  Awaiting official response.
                </p>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
