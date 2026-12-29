import { useState, useEffect, useCallback } from 'react';
import { MotionConfig, motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles,
  Copy,
  Check,
  RotateCcw,
  AlertCircle,
  Loader2,
  ShieldCheck,
  ArrowRight,
  Lock,
  CheckCircle2,
  AlertTriangle,
  HelpCircle,
  Layers,
  RefreshCw,
} from 'lucide-react';
import { JUDGE_DEMO_EXAMPLE, EXAMPLE_TEMPLATES } from './data/examples.js';
import {
  assembleProjectBrief,
  briefToMarkdown,
  questionsToText,
  deliverablesToText,
} from './utils/briefAssembler.js';
import { SourceViewer } from './components/SourceViewer.jsx';
import { ScopeDashboard } from './components/ScopeDashboard.jsx';
import { BriefBuilder } from './components/BriefBuilder.jsx';
import { DeliverablesChecklist } from './components/DeliverablesChecklist.jsx';
import { ClarificationCentre } from './components/ClarificationCentre.jsx';

const MAX_CHARS = 5000;
const API_BASE =
  import.meta.env.VITE_API_BASE_URL ?? (import.meta.env.DEV ? 'http://localhost:8787' : '');

async function copyTextToClipboard(text) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.focus();
  textarea.select();
  if (typeof document.execCommand === 'function') {
    document.execCommand('copy');
  }
  document.body.removeChild(textarea);
}

const SCOPE_CARDS = [
  {
    title: 'Confirmed',
    desc: 'Explicitly committed in the client’s message with verbatim verified source wording.',
    icon: CheckCircle2,
    accent: 'text-[#10B981]',
    border: 'border-[#10B981]/25 hover:border-[#10B981]/60',
    tint: 'bg-[#10B981]/10',
    badge: 'bg-[#10B981]/15 text-[#10B981] border-[#10B981]/30',
  },
  {
    title: 'Unclear',
    desc: 'Hedged, contradictory, or subjective terms (e.g. “modern”, “quickly”) needing clarity.',
    icon: AlertTriangle,
    accent: 'text-[#F59E0B]',
    border: 'border-[#F59E0B]/25 hover:border-[#F59E0B]/60',
    tint: 'bg-[#F59E0B]/10',
    badge: 'bg-[#F59E0B]/15 text-[#F59E0B] border-[#F59E0B]/30',
  },
  {
    title: 'Missing',
    desc: 'Critical project-specific decisions omitted by the client (deadlines, payments, assets).',
    icon: HelpCircle,
    accent: 'text-[#FB7185]',
    border: 'border-[#FB7185]/25 hover:border-[#FB7185]/60',
    tint: 'bg-[#FB7185]/10',
    badge: 'bg-[#FB7185]/15 text-[#FB7185] border-[#FB7185]/30',
  },
];

export default function App() {
  const [requestText, setRequestText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [brief, setBrief] = useState(null);
  const [activeReqId, setActiveReqId] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [confirmClear, setConfirmClear] = useState(false);
  const [copiedBanner, setCopiedBanner] = useState('');

  useEffect(() => {
    if (analysis) {
      setBrief(assembleProjectBrief(analysis));
    } else {
      setBrief(null);
    }
  }, [analysis]);

  const charCount = requestText.length;
  const isOverLimit = charCount > MAX_CHARS;

  const handleAnalyze = useCallback(async () => {
    if (!requestText.trim()) {
      setError('Please paste a client project request or select an example first.');
      return;
    }
    if (requestText.length > MAX_CHARS) {
      setError(`Request exceeds the ${MAX_CHARS.toLocaleString()} character limit.`);
      return;
    }

    setLoading(true);
    setError(null);

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 30000);

    try {
      const response = await fetch(`${API_BASE}/api/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({ requestText }),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.error || `Analysis failed with status ${response.status}.`);
      }

      setAnalysis(data);
      setBrief(assembleProjectBrief(data));
      setActiveReqId(null);
      setActiveTab('overview');
    } catch (err) {
      if (err.name === 'AbortError') {
        setError('Analysis timed out after 30 seconds. Your original request is preserved—please retry.');
      } else {
        setError(
          err.message ||
            'Unable to reach the analysis server. Your original request has been preserved.'
        );
      }
    } finally {
      clearTimeout(timer);
      setLoading(false);
    }
  }, [requestText]);

  function handleUpdateRequirement(id, patch) {
    setAnalysis((prev) => ({
      ...prev,
      requirements: prev.requirements.map((r) => (r.id === id ? { ...r, ...patch } : r)),
    }));
  }

  function handleDeleteRequirement(id) {
    setAnalysis((prev) => ({
      ...prev,
      requirements: prev.requirements.filter((r) => r.id !== id),
    }));
  }

  function handleAddRequirement({ statement, category }) {
    const newReq = {
      id: `user-req-${Date.now()}`,
      category,
      statement,
      status: 'Confirmed',
      polarity: 'inclusion',
      evidenceQuote: null,
      evidenceStatus: 'verified',
      sourceSpan: null,
      origin: 'added_by_user',
      priority: 'MEDIUM',
    };
    setAnalysis((prev) => ({
      ...prev,
      requirements: [newReq, ...prev.requirements],
    }));
  }

  function handleResolveGap(gap, resolutionText) {
    const resolvedReq = {
      id: `user-gap-${Date.now()}`,
      category: gap.category,
      statement: `${gap.title}: ${resolutionText}`,
      status: 'Confirmed',
      polarity: 'inclusion',
      evidenceQuote: null,
      evidenceStatus: 'verified',
      sourceSpan: null,
      origin: 'added_by_user',
      priority: gap.priority || 'MEDIUM',
    };
    setAnalysis((prev) => ({
      ...prev,
      requirements: [...prev.requirements, resolvedReq],
      missingDecisions: prev.missingDecisions.filter((g) => g.id !== gap.id),
      clarificationQuestions: prev.clarificationQuestions.filter((q) => q.targetId !== gap.id),
    }));
  }

  function handleToggleDeliverable(id) {
    setAnalysis((prev) => ({
      ...prev,
      deliverables: prev.deliverables.map((d) =>
        d.id === id ? { ...d, completed: !d.completed } : d
      ),
    }));
  }

  function handleUpdateDeliverable(id, patch) {
    setAnalysis((prev) => ({
      ...prev,
      deliverables: prev.deliverables.map((d) => (d.id === id ? { ...d, ...patch } : d)),
    }));
  }

  function handleDeleteDeliverable(id) {
    setAnalysis((prev) => ({
      ...prev,
      deliverables: prev.deliverables.filter((d) => d.id !== id),
    }));
  }

  function handleAddDeliverable({ title, description }) {
    const newDel = {
      id: `user-del-${Date.now()}`,
      title,
      description,
      confirmed: true,
      origin: 'added_by_user',
      completed: false,
    };
    setAnalysis((prev) => ({
      ...prev,
      deliverables: [...prev.deliverables, newDel],
    }));
  }

  function handleUpdateQuestion(id, newQuestion) {
    setAnalysis((prev) => ({
      ...prev,
      clarificationQuestions: prev.clarificationQuestions.map((q) =>
        q.id === id ? { ...q, question: newQuestion } : q
      ),
    }));
  }

  async function copyWithToast(text, label) {
    await copyTextToClipboard(text);
    setCopiedBanner(label);
    setTimeout(() => setCopiedBanner(''), 2200);
  }

  function handleClearWorkspace() {
    setRequestText('');
    setAnalysis(null);
    setBrief(null);
    setError(null);
    setActiveReqId(null);
    setConfirmClear(false);
  }

  const confirmedCount = analysis
    ? analysis.requirements.filter((r) => r.status === 'Confirmed').length
    : 0;
  const unclearCount = analysis
    ? analysis.requirements.filter((r) => r.status === 'Unclear' || r.status === 'Needs review')
        .length
    : 0;
  const missingCount = analysis ? (analysis.missingDecisions || []).length : 0;
  const totalCount = analysis ? analysis.requirements.length + missingCount : 0;

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen bg-white text-slate-900 selection:bg-[#10B981]/40 selection:text-white">
        {/* Ambient Background Orbs & Subtle Dot Grid */}
        <div className="pointer-events-none fixed inset-0 overflow-hidden">
          <div className="bg-dot-grid absolute inset-0 opacity-70" />
          <div className="animate-orb-slow absolute -top-28 -left-24 h-96 w-96 rounded-full bg-[#10B981]/10 blur-[120px]" />
          <div className="animate-orb-slower absolute top-20 right-[-80px] h-[420px] w-[420px] rounded-full bg-[#0D9488]/10 blur-[130px]" />
          <div className="animate-orb-slow absolute bottom-[-100px] left-1/3 h-80 w-80 rounded-full bg-[#F59E0B]/8 blur-[120px]" />
        </div>

        {/* Sticky Translucent Navbar */}
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/85 backdrop-blur-xl">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#10B981] to-[#0D9488] font-display text-lg font-extrabold text-white shadow-md shadow-[#10B981]/25">
                B
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-display text-lg font-extrabold tracking-tight text-slate-900">
                    BriefReady
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-600" />
                    AI Scope Intelligence
                  </span>
                  <span className="hidden md:inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[10px] font-semibold text-slate-600">
                    Team Sloggers · Bhanu Prakash
                  </span>
                </div>
                <p className="text-xs text-slate-600">Extract requirements. Never invent them.</p>
              </div>
            </div>

            {analysis && (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    copyWithToast(briefToMarkdown(brief, analysis), 'Complete Brief (Markdown)')
                  }
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#10B981] to-[#0D9488] px-3.5 py-1.5 text-xs font-bold text-white shadow-md shadow-[#10B981]/20 hover:brightness-110 transition"
                >
                  <Copy className="h-3.5 w-3.5" />
                  Copy Complete Brief
                </button>
                <button
                  type="button"
                  onClick={() =>
                    copyWithToast(questionsToText(analysis.clarificationQuestions), 'Client Questions')
                  }
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-900 hover:border-[#2DD4BF] transition"
                >
                  <Copy className="h-3.5 w-3.5 text-[#FB7185]" />
                  Copy Questions
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(true)}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:border-rose-400/40 hover:text-rose-700 transition"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Clear
                </button>
              </div>
            )}
          </div>
        </header>

        {/* Animated Toast */}
        <AnimatePresence>
          {copiedBanner && (
            <motion.div
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.96 }}
              role="status"
              className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-xl border border-[#2DD4BF]/40 bg-white px-4 py-2.5 text-xs font-semibold text-slate-900 shadow-2xl shadow-slate-900/10"
            >
              <Check className="h-4 w-4 text-[#10B981]" />
              Copied {copiedBanner} to clipboard
            </motion.div>
          )}
        </AnimatePresence>

        {/* Clear Confirmation Modal */}
        <AnimatePresence>
          {confirmClear && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              role="dialog"
              aria-modal="true"
              aria-label="Confirm clear workspace"
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
            >
              <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
              >
                <h3 className="font-display text-lg font-bold text-slate-900">Clear Workspace?</h3>
                <p className="mt-2 text-sm text-slate-600">
                  This will remove the current client request, extracted requirements, and brief edits from this session.
                </p>
                <div className="mt-5 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmClear(false)}
                    className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleClearWorkspace}
                    className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-500"
                  >
                    Yes, Clear Workspace
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        <main className="relative z-10 mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-10">
          {/* Hero / Input Workspace */}
          <section className="mb-10 grid items-start gap-8 lg:grid-cols-12">
            {/* Hero Left */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="lg:col-span-5 space-y-6"
            >
              <div>
                <h1 className="font-display text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl lg:text-[42px] lg:leading-[1.12]">
                  Before you build it,{' '}
                  <span className="relative inline-block bg-gradient-to-r from-[#2DD4BF] via-[#14B8A6] to-[#FB7185] bg-clip-text text-transparent">
                    understand it.
                    <span className="absolute -bottom-1 left-0 h-[3px] w-full rounded-full bg-gradient-to-r from-[#2DD4BF] to-[#0D9488] opacity-80" />
                  </span>
                </h1>
                <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base">
                  Transform vague client requests into structured, evidence-backed project briefs.
                  Understand what is agreed, what needs clarification, and what remains undecided.
                </p>
              </div>

              {/* 3 Trust Indicators */}
              <div className="flex flex-wrap gap-2.5">
                {[
                  'Evidence-backed analysis',
                  'Intelligent scope detection',
                  'Human-approved requirements',
                ].map((label) => (
                  <span
                    key={label}
                    className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-600"
                  >
                    <ShieldCheck className="h-3.5 w-3.5 text-teal-700" aria-hidden="true" />
                    {label}
                  </span>
                ))}
              </div>

              {/* 3 Scope Model Cards */}
              <div className="space-y-2.5">
                {SCOPE_CARDS.map((card) => {
                  const Icon = card.icon;
                  return (
                    <div
                      key={card.title}
                      className={`group flex items-start gap-3 rounded-xl border bg-white p-3.5 transition duration-200 hover:-translate-y-0.5 ${card.border}`}
                    >
                      <div className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${card.tint} ${card.accent}`}>
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-display text-xs font-bold text-slate-900">
                            {card.title}
                          </span>
                          <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${card.badge}`}>
                            Status
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs leading-relaxed text-slate-600">{card.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>

            {/* Hero Right: AI Workspace Card */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.32, delay: 0.05 }}
              className="lg:col-span-7"
            >
              <div className="relative rounded-2xl bg-gradient-to-br from-[#14B8A6]/30 via-[#27272A] to-[#0D9488]/30 p-[1px] shadow-2xl shadow-[#10B981]/10">
                <div className="rounded-2xl bg-white p-5 sm:p-6 backdrop-blur-xl">
                  <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <label
                        htmlFor="client-request-input"
                        className="font-display text-sm font-bold text-slate-900"
                      >
                        Paste Client Project Request
                      </label>
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#10B981]/30 bg-[#10B981]/10 px-2.5 py-0.5 text-[11px] font-medium text-[#10B981]">
                        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#10B981]" />
                        Ready to analyze
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setRequestText(JUDGE_DEMO_EXAMPLE.text);
                        setError(null);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#FB7185]/40 bg-[#0D9488]/15 px-3 py-1 text-xs font-bold text-rose-800 hover:bg-[#0D9488]/30 transition"
                    >
                      <Sparkles className="h-3.5 w-3.5 text-[#FB7185]" />
                      {JUDGE_DEMO_EXAMPLE.label}
                    </button>
                  </div>

                  <textarea
                    id="client-request-input"
                    rows={6}
                    value={requestText}
                    onChange={(e) => {
                      setRequestText(e.target.value);
                      if (error) setError(null);
                    }}
                    onKeyDown={(e) => {
                      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter' && !loading) {
                        e.preventDefault();
                        handleAnalyze();
                      }
                    }}
                    placeholder="Paste a WhatsApp message, email, or informal project brief here..."
                    className="w-full rounded-xl border border-slate-200 bg-white p-4 text-sm leading-relaxed text-slate-900 placeholder:text-slate-500 transition focus:border-[#2DD4BF]"
                  />

                  <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="inline-flex items-center gap-1.5 text-slate-500">
                      <Lock className="h-3 w-3 text-teal-700" aria-hidden="true" />
                      Sent only for live analysis; not stored. Remove personal names or secrets.
                    </span>
                    <span
                      className={`font-mono text-xs font-medium ${
                        isOverLimit ? 'font-bold text-rose-400' : 'text-slate-600'
                      }`}
                    >
                      {charCount.toLocaleString()} / {MAX_CHARS.toLocaleString()} chars
                    </span>
                  </div>

                  {/* Example Template Chips */}
                  <div className="mt-4">
                    <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      Or load an editable template
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {EXAMPLE_TEMPLATES.map((tpl) => (
                        <button
                          key={tpl.id}
                          type="button"
                          onClick={() => {
                            setRequestText(tpl.text);
                            setError(null);
                          }}
                          className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-600 hover:border-[#14B8A6] hover:bg-slate-100 hover:text-slate-900 transition"
                        >
                          {tpl.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {error && (
                    <div
                      role="alert"
                      className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800"
                    >
                      <div className="flex items-center gap-2">
                        <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
                        <span>{error}</span>
                      </div>
                      <button
                        type="button"
                        onClick={handleAnalyze}
                        className="rounded-lg bg-rose-600 px-3 py-1 font-semibold text-white hover:bg-rose-500"
                      >
                        Retry
                      </button>
                    </div>
                  )}

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4">
                    <span className="inline-flex items-center gap-1.5 text-xs text-slate-600">
                      <ShieldCheck className="h-4 w-4 text-[#10B981]" aria-hidden="true" />
                      AI interprets. Code verifies quotes. You approve.
                    </span>
                    <button
                      type="button"
                      disabled={loading}
                      onClick={handleAnalyze}
                      className="group inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#10B981] to-[#0D9488] px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-[#10B981]/25 hover:brightness-110 active:scale-[0.99] disabled:opacity-60 transition cursor-pointer"
                    >
                      {loading ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Analyzing Scope...
                        </>
                      ) : (
                        <>
                          Analyze Request
                          <span className="hidden sm:inline rounded bg-white/15 px-1.5 py-0.5 text-[10px] font-semibold">
                            ⌘↵
                          </span>
                          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </section>

          {/* Loading Skeleton */}
          {loading && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              role="status"
              className="mb-8 rounded-2xl border border-[#14B8A6]/40 bg-white p-6 shadow-xl"
            >
              <div className="flex items-center justify-center gap-3">
                <Loader2 className="h-6 w-6 animate-spin text-teal-700" />
                <p className="font-display text-base font-bold text-slate-900">
                  Analyzing client request &amp; verifying evidence...
                </p>
              </div>
              <div className="mx-auto mt-4 grid max-w-2xl gap-2.5 sm:grid-cols-3">
                {[
                  '1. Structured AI Extraction',
                  '2. Verbatim Quote Verification',
                  '3. Scope Rules & Gap Filtering',
                ].map((step) => (
                  <div
                    key={step}
                    className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-center text-xs font-semibold text-slate-600"
                  >
                    {step}
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* Analysis Dashboard */}
          {analysis && !loading && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28 }}
              className="space-y-6"
            >
              {/* Dashboard Header + 4 Summary Cards */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xl">
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-display text-xl font-extrabold text-slate-900">
                        Scope Intelligence Dashboard
                      </h2>
                      <span className="rounded-full border border-[#10B981]/30 bg-[#10B981]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#10B981]">
                        Analysis Complete
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-600">{analysis.projectOverview}</p>
                  </div>
                  <button
                    type="button"
                    onClick={handleAnalyze}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-900 hover:border-[#2DD4BF] transition"
                  >
                    <RefreshCw className="h-3.5 w-3.5 text-teal-700" />
                    Re-analyze
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <div className="rounded-xl border border-[#10B981]/30 bg-slate-50 p-4 transition hover:-translate-y-0.5">
                    <div className="flex items-center justify-between text-xs font-medium text-slate-600">
                      <span>Confirmed</span>
                      <CheckCircle2 className="h-4 w-4 text-[#10B981]" />
                    </div>
                    <div className="mt-2 font-display text-3xl font-extrabold text-[#10B981]">
                      {confirmedCount}
                    </div>
                  </div>
                  <div className="rounded-xl border border-[#F59E0B]/30 bg-slate-50 p-4 transition hover:-translate-y-0.5">
                    <div className="flex items-center justify-between text-xs font-medium text-slate-600">
                      <span>Unclear</span>
                      <AlertTriangle className="h-4 w-4 text-[#F59E0B]" />
                    </div>
                    <div className="mt-2 font-display text-3xl font-extrabold text-[#F59E0B]">
                      {unclearCount}
                    </div>
                  </div>
                  <div className="rounded-xl border border-[#FB7185]/30 bg-slate-50 p-4 transition hover:-translate-y-0.5">
                    <div className="flex items-center justify-between text-xs font-medium text-slate-600">
                      <span>Missing</span>
                      <HelpCircle className="h-4 w-4 text-[#FB7185]" />
                    </div>
                    <div className="mt-2 font-display text-3xl font-extrabold text-[#FB7185]">
                      {missingCount}
                    </div>
                  </div>
                  <div className="rounded-xl border border-[#14B8A6]/30 bg-slate-50 p-4 transition hover:-translate-y-0.5">
                    <div className="flex items-center justify-between text-xs font-medium text-slate-600">
                      <span>Total Items</span>
                      <Layers className="h-4 w-4 text-teal-700" />
                    </div>
                    <div className="mt-2 font-display text-3xl font-extrabold text-slate-900">
                      {totalCount}
                    </div>
                  </div>
                </div>
              </div>

              {/* Animated Navigation Tabs */}
              <nav
                aria-label="Workspace sections"
                className="flex flex-wrap gap-2 border-b border-slate-200 pb-3"
              >
                {[
                  { id: 'overview', label: 'Overview' },
                  { id: 'requirements', label: `Requirements (${analysis.requirements.length})` },
                  { id: 'deliverables', label: `Deliverables (${analysis.deliverables.length})` },
                  {
                    id: 'clarifications',
                    label: `Clarifications (${analysis.clarificationQuestions.length})`,
                  },
                  { id: 'brief', label: 'Project Brief' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`relative rounded-xl px-4 py-2 text-xs font-bold transition ${
                      activeTab === tab.id
                        ? 'text-white'
                        : 'border border-slate-200 bg-white text-slate-600 hover:border-[#14B8A6] hover:text-slate-900'
                    }`}
                  >
                    {activeTab === tab.id && (
                      <motion.span
                        layoutId="activeTabPill"
                        className="absolute inset-0 -z-10 rounded-xl bg-gradient-to-r from-[#10B981] to-[#0D9488]"
                        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      />
                    )}
                    {tab.label}
                  </button>
                ))}
              </nav>

              {(activeTab === 'overview' || activeTab === 'requirements') && (
                <>
                  <SourceViewer
                    originalRequest={analysis.originalRequest}
                    requirements={analysis.requirements}
                    activeReqId={activeReqId}
                    onSelectReq={setActiveReqId}
                  />
                  <ScopeDashboard
                    analysis={analysis}
                    activeReqId={activeReqId}
                    onSelectReq={setActiveReqId}
                    onUpdateRequirement={handleUpdateRequirement}
                    onDeleteRequirement={handleDeleteRequirement}
                    onAddRequirement={handleAddRequirement}
                    onResolveGap={handleResolveGap}
                  />
                </>
              )}

              {(activeTab === 'overview' || activeTab === 'brief') && (
                <BriefBuilder
                  brief={brief}
                  onUpdateBrief={setBrief}
                  onCopyMarkdown={() =>
                    copyWithToast(briefToMarkdown(brief, analysis), 'Brief Markdown')
                  }
                />
              )}

              {(activeTab === 'overview' || activeTab === 'deliverables') && (
                <DeliverablesChecklist
                  deliverables={analysis.deliverables}
                  onToggle={handleToggleDeliverable}
                  onUpdate={handleUpdateDeliverable}
                  onDelete={handleDeleteDeliverable}
                  onAdd={handleAddDeliverable}
                  onCopyChecklist={() =>
                    copyWithToast(
                      deliverablesToText(analysis.deliverables),
                      'Deliverables Checklist'
                    )
                  }
                />
              )}

              {(activeTab === 'overview' || activeTab === 'clarifications') && (
                <ClarificationCentre
                  questions={analysis.clarificationQuestions}
                  onUpdateQuestion={handleUpdateQuestion}
                  onCopyOne={(text) => copyWithToast(text, 'Clarification Question')}
                  onCopyAll={() =>
                    copyWithToast(
                      questionsToText(analysis.clarificationQuestions),
                      'All Client Questions'
                    )
                  }
                />
              )}
            </motion.div>
          )}

          {/* Footer */}
          <footer className="mt-16 border-t border-slate-200 pt-6 pb-8 text-center text-xs text-slate-500">
            <div className="font-semibold text-slate-900">
              BriefReady · Extract requirements. Never invent them.
            </div>
            <div className="mt-1 text-slate-600">
              Built by <span className="font-semibold text-slate-900">Bhanu Prakash</span> ·{' '}
              <a
                href="mailto:124cs0008@iiitk.ac.in"
                className="font-medium text-emerald-700 hover:underline"
              >
                124cs0008@iiitk.ac.in
              </a>{' '}
              · <span className="font-semibold text-slate-900">Team Sloggers</span>
            </div>
          </footer>
        </main>
      </div>
    </MotionConfig>
  );
}
