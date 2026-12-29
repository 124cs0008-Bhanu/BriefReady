import { useState, useEffect, useCallback } from 'react';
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
} from 'lucide-react';
import { JUDGE_DEMO_EXAMPLE, EXAMPLE_TEMPLATES } from './data/examples.js';
import {
  assembleProjectBrief,
  briefToMarkdown,
  questionsToText,
  deliverablesToText,
} from './utils/briefAssembler.js';
import { StatusBadge } from './components/StatusBadge.jsx';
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

export default function App() {
  const [requestText, setRequestText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [brief, setBrief] = useState(null);
  const [activeReqId, setActiveReqId] = useState(null);
  const [activeTab, setActiveTab] = useState('all');
  const [confirmClear, setConfirmClear] = useState(false);
  const [copiedBanner, setCopiedBanner] = useState('');

  // Re-assemble brief whenever structured analysis records change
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

    try {
      const response = await fetch(`${API_BASE}/api/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ requestText }),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.error || `Analysis failed with status ${response.status}.`);
      }

      setAnalysis(data);
      setBrief(assembleProjectBrief(data));
      setActiveReqId(null);
      setActiveTab('all');
    } catch (err) {
      setError(
        err.message ||
          'Unable to reach the analysis server. Your original request has been preserved.'
      );
    } finally {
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

  return (
    <div className="min-h-screen bg-[#FDFBD4] text-[#1C1C22]">
      {/* Top Bar */}
      <header className="sticky top-0 z-20 border-b border-[#E5E1C3] bg-[#FDFBD4]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1C1C22] text-[#FDFBD4] font-display font-extrabold text-lg">
              B
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-display text-lg font-extrabold tracking-tight">
                  BriefReady
                </span>
                <span className="rounded-full border border-[#BDB96A] bg-[#EEF2D6] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#2F3310]">
                  Scope Intelligence
                </span>
              </div>
              <p className="text-xs text-[#52525E]">Extract requirements. Never invent them.</p>
            </div>
          </div>

          {analysis && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => copyWithToast(briefToMarkdown(brief, analysis), 'Complete Brief (Markdown)')}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#CF6DFC] px-3 py-1.5 text-xs font-bold text-[#1C1C22] hover:brightness-95 transition"
              >
                <Copy className="h-3.5 w-3.5" />
                Copy Complete Brief
              </button>
              <button
                type="button"
                onClick={() =>
                  copyWithToast(questionsToText(analysis.clarificationQuestions), 'Client Questions')
                }
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#C1BFFF] px-3 py-1.5 text-xs font-bold text-[#1C1C22] hover:brightness-95 transition"
              >
                <Copy className="h-3.5 w-3.5" />
                Copy Questions
              </button>
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="inline-flex items-center gap-1 rounded-xl border border-[#E5E1C3] bg-white px-3 py-1.5 text-xs font-semibold text-[#52525E] hover:text-[#1C1C22]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Clear
              </button>
            </div>
          )}
        </div>
      </header>

      {copiedBanner && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-xl bg-[#1C1C22] px-4 py-2.5 text-xs font-semibold text-[#FDFBD4] shadow-lg"
        >
          <Check className="h-4 w-4 text-[#CF6DFC]" />
          Copied {copiedBanner} to clipboard
        </div>
      )}

      {/* Clear Confirmation Modal */}
      {confirmClear && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Confirm clear workspace"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
        >
          <div className="w-full max-w-md rounded-2xl border border-[#E5E1C3] bg-[#FFFDF5] p-6 shadow-xl">
            <h3 className="font-display text-lg font-bold text-[#1C1C22]">Clear Workspace?</h3>
            <p className="mt-2 text-sm text-[#52525E]">
              This will remove the current client request, extracted requirements, and brief edits from this session.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="rounded-xl border border-[#E5E1C3] bg-white px-4 py-2 text-xs font-semibold text-[#1C1C22]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleClearWorkspace}
                className="rounded-xl bg-[#1C1C22] px-4 py-2 text-xs font-semibold text-white"
              >
                Yes, Clear Workspace
              </button>
            </div>
          </div>
        </div>
      )}

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        {/* Welcome / Input Workspace */}
        <section className="mb-8 grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-5 flex flex-col justify-between space-y-5">
            <div>
              <h1 className="font-display text-3xl font-extrabold tracking-tight text-[#1C1C22] sm:text-4xl">
                Before you build it, understand it.
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-[#52525E] sm:text-base">
                Turn unclear client requests into structured, evidence-backed project briefs. Know
                what is agreed, what needs clarification, and what is still undecided.
              </p>
            </div>

            {/* 3 Status Explainer */}
            <div className="rounded-2xl border border-[#E5E1C3] bg-[#FFFDF5] p-4 space-y-2.5">
              <div className="text-xs font-bold uppercase tracking-wider text-[#52525E]">
                Three-Status Scope Model
              </div>
              <div className="flex items-start gap-2.5">
                <StatusBadge type="Confirmed" className="mt-0.5 shrink-0" />
                <p className="text-xs text-[#52525E]">
                  Explicitly committed in the client’s message with verified source wording.
                </p>
              </div>
              <div className="flex items-start gap-2.5">
                <StatusBadge type="Unclear" className="mt-0.5 shrink-0" />
                <p className="text-xs text-[#52525E]">
                  Hedged, contradictory, or subjective (e.g. “modern”, “quickly”) and needs clarification.
                </p>
              </div>
              <div className="flex items-start gap-2.5">
                <StatusBadge type="Missing" className="mt-0.5 shrink-0" />
                <p className="text-xs text-[#52525E]">
                  Important decisions omitted by the client (deadlines, payments, content ownership).
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-[#E5E1C3] bg-white p-5 shadow-xs">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="client-request-input"
                  className="font-display text-sm font-bold text-[#1C1C22]"
                >
                  Paste Client Project Request
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setRequestText(JUDGE_DEMO_EXAMPLE.text);
                    setError(null);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#CF6DFC] bg-[#FDF5FF] px-3 py-1 text-xs font-bold text-[#5B137A] hover:bg-[#fae6ff] transition"
                >
                  <Sparkles className="h-3.5 w-3.5" />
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
                className="w-full rounded-xl border border-[#E5E1C3] bg-[#FFFDF5] p-3.5 text-sm leading-relaxed text-[#1C1C22] placeholder:text-[#8A8A96] transition focus:border-[#CF6DFC] focus:bg-white"
              />

              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="inline-flex items-center gap-1 text-[#52525E]">
                  <Lock className="h-3 w-3" aria-hidden="true" />
                  Sent only for live analysis; not stored. Remove personal names or secrets.
                </span>
                <span
                  className={`font-medium ${
                    isOverLimit ? 'text-rose-700 font-bold' : 'text-[#52525E]'
                  }`}
                >
                  {charCount.toLocaleString()} / {MAX_CHARS.toLocaleString()} chars
                </span>
              </div>

              {/* Example Templates */}
              <div className="mt-4">
                <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-[#52525E]">
                  Or load an editable template:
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
                      className="rounded-lg border border-[#E5E1C3] bg-[#FFFDF5] px-2.5 py-1 text-xs font-medium text-[#1C1C22] hover:border-[#BDB96A] hover:bg-[#EEF2D6]/50 transition"
                    >
                      {tpl.label}
                    </button>
                  ))}
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-300 bg-rose-50 p-3 text-xs text-rose-900"
                >
                  <div className="flex items-center gap-2">
                    <AlertCircle className="h-4 w-4 shrink-0 text-rose-700" />
                    <span>{error}</span>
                  </div>
                  <button
                    type="button"
                    onClick={handleAnalyze}
                    className="rounded-lg bg-rose-900 px-3 py-1 font-semibold text-white hover:opacity-90"
                  >
                    Retry
                  </button>
                </div>
              )}

              <div className="mt-5 flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-1.5 text-xs text-[#52525E]">
                  <ShieldCheck className="h-4 w-4 text-[#6D6924]" aria-hidden="true" />
                  AI interprets. Code verifies quotes. You approve.
                </span>
                <button
                  type="button"
                  disabled={loading}
                  onClick={handleAnalyze}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#CF6DFC] px-5 py-2.5 text-sm font-bold text-[#1C1C22] shadow-sm hover:brightness-95 active:scale-[0.99] disabled:opacity-60 transition cursor-pointer"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Analyzing Scope...
                    </>
                  ) : (
                    <>
                      Analyze Request
                      <span className="hidden sm:inline rounded bg-black/10 px-1.5 py-0.5 text-[10px] font-semibold">
                        ⌘↵
                      </span>
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Loading Stepper */}
        {loading && (
          <div
            role="status"
            className="animate-fade-up mb-8 rounded-2xl border border-[#C1BFFF] bg-white p-6 shadow-sm"
          >
            <div className="flex items-center justify-center gap-3">
              <Loader2 className="h-6 w-6 animate-spin text-[#4B44B2]" />
              <p className="font-display text-base font-bold text-[#1C1C22]">
                Analyzing client request &amp; verifying evidence...
              </p>
            </div>
            <div className="mx-auto mt-4 grid max-w-2xl gap-2 sm:grid-cols-3">
              {[
                '1. Structured AI Extraction',
                '2. Verbatim Quote Verification',
                '3. Scope Rules & Gap Filtering',
              ].map((step) => (
                <div
                  key={step}
                  className="rounded-xl border border-[#E5E1C3] bg-[#FFFDF5] px-3 py-2 text-center text-xs font-semibold text-[#52525E]"
                >
                  {step}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Analysis Workspace */}
        {analysis && !loading && (
          <div className="space-y-6">
            {/* Section Navigation Tabs */}
            <nav
              aria-label="Workspace sections"
              className="flex flex-wrap gap-2 border-b border-[#E5E1C3] pb-3"
            >
              {[
                { id: 'all', label: 'Full Workspace' },
                { id: 'intelligence', label: 'Scope Intelligence' },
                { id: 'brief', label: 'Project Brief (9 Sections)' },
                { id: 'deliverables', label: `Deliverables (${analysis.deliverables.length})` },
                {
                  id: 'questions',
                  label: `Client Questions (${analysis.clarificationQuestions.length})`,
                },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
                    activeTab === tab.id
                      ? 'bg-[#1C1C22] text-[#FDFBD4]'
                      : 'bg-white border border-[#E5E1C3] text-[#1C1C22] hover:border-[#BDB96A]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </nav>

            {(activeTab === 'all' || activeTab === 'intelligence') && (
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

            {(activeTab === 'all' || activeTab === 'brief') && (
              <BriefBuilder
                brief={brief}
                onUpdateBrief={setBrief}
                onCopyMarkdown={() =>
                  copyWithToast(briefToMarkdown(brief, analysis), 'Brief Markdown')
                }
              />
            )}

            {(activeTab === 'all' || activeTab === 'deliverables') && (
              <DeliverablesChecklist
                deliverables={analysis.deliverables}
                onToggle={handleToggleDeliverable}
                onUpdate={handleUpdateDeliverable}
                onDelete={handleDeleteDeliverable}
                onAdd={handleAddDeliverable}
                onCopyChecklist={() =>
                  copyWithToast(deliverablesToText(analysis.deliverables), 'Deliverables Checklist')
                }
              />
            )}

            {(activeTab === 'all' || activeTab === 'questions') && (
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
          </div>
        )}
        {/* Footer */}
        <footer className="mt-14 border-t border-[#E5E1C3] pt-6 pb-8 text-center text-xs text-[#52525E]">
          <span className="font-semibold text-[#1C1C22]">BriefReady</span> · Extract requirements. Never invent them. · AI interprets, code verifies quotes, humans approve.
        </footer>
      </main>
    </div>
  );
}
