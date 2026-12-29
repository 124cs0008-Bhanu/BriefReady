import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CheckCircle2,
  AlertTriangle,
  HelpCircle,
  Sparkles,
  Pencil,
  Trash2,
  Plus,
  Check,
  X,
  ChevronDown,
  ShieldCheck,
} from 'lucide-react';
import { StatusBadge } from './StatusBadge.jsx';

const CATEGORIES = [
  'deliverables',
  'features',
  'constraints',
  'deadlines',
  'responsibilities',
  'content_requirements',
  'acceptance_criteria',
];

export function ScopeDashboard({
  analysis,
  activeReqId,
  onSelectReq,
  onUpdateRequirement,
  onDeleteRequirement,
  onAddRequirement,
  onResolveGap,
}) {
  const [editingId, setEditingId] = useState(null);
  const [editDraft, setEditDraft] = useState('');
  const [expandedIds, setExpandedIds] = useState({});
  const [showAddForm, setShowAddForm] = useState(false);
  const [newStatement, setNewStatement] = useState('');
  const [newCategory, setNewCategory] = useState('features');
  const [resolvingGapId, setResolvingGapId] = useState(null);
  const [gapResolutionText, setGapResolutionText] = useState('');

  const confirmed = analysis.requirements.filter((r) => r.status === 'Confirmed');
  const unclear = analysis.requirements.filter(
    (r) => r.status === 'Unclear' || r.status === 'Needs review'
  );
  const missing = analysis.missingDecisions || [];
  const ambiguities = analysis.ambiguityFlags || [];

  const extractedCount = analysis.requirements.filter(
    (r) => r.origin === 'extracted_from_client'
  ).length;
  const userAddedCount = analysis.requirements.filter((r) => r.origin === 'added_by_user').length;
  const aiSuggestedDeliverables = (analysis.deliverables || []).filter(
    (d) => d.origin === 'suggested_by_ai'
  ).length;
  const awaitingCount = unclear.length + missing.length;

  function toggleExpand(id) {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  function startEdit(req) {
    setEditingId(req.id);
    setEditDraft(req.statement);
  }

  function saveEdit(id) {
    if (editDraft.trim()) {
      onUpdateRequirement(id, { statement: editDraft.trim() });
    }
    setEditingId(null);
  }

  function handleAddSubmit(e) {
    e.preventDefault();
    if (!newStatement.trim()) return;
    onAddRequirement({
      statement: newStatement.trim(),
      category: newCategory,
    });
    setNewStatement('');
    setShowAddForm(false);
  }

  function submitGapResolution(gap) {
    if (!gapResolutionText.trim()) return;
    onResolveGap(gap, gapResolutionText.trim());
    setResolvingGapId(null);
    setGapResolutionText('');
  }

  return (
    <div className="space-y-6">
      {/* Scope Integrity & Provenance Bar */}
      <section
        aria-label="Scope Integrity Panel"
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-lg shadow-slate-200/70"
      >
        <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-teal-700" aria-hidden="true" />
            <h2 className="font-display text-sm font-bold uppercase tracking-wider text-slate-900">
              Scope Integrity &amp; Provenance
            </h2>
          </div>
          <span className="rounded-full border border-[#14B8A6]/40 bg-[#10B981]/15 px-3 py-1 text-xs font-semibold text-teal-700">
            Detected Type: {analysis.projectType.replace('_', ' ').toUpperCase()}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
            <div className="text-[11px] font-medium text-slate-600">Extracted from client</div>
            <div className="mt-1 font-display text-2xl font-bold text-slate-900">
              {extractedCount}
            </div>
          </div>
          <div className="rounded-xl border border-[#0D9488]/30 bg-[#0D9488]/10 p-3">
            <div className="text-[11px] font-medium text-[#FB7185]">Suggested by AI</div>
            <div className="mt-1 font-display text-2xl font-bold text-rose-800">
              {aiSuggestedDeliverables}
            </div>
          </div>
          <div className="rounded-xl border border-[#10B981]/35 bg-[#10B981]/10 p-3">
            <div className="text-[11px] font-medium text-teal-700">Added by user</div>
            <div className="mt-1 font-display text-2xl font-bold text-teal-900">
              {userAddedCount}
            </div>
          </div>
          <div className="rounded-xl border border-[#F59E0B]/30 bg-[#F59E0B]/10 p-3">
            <div className="text-[11px] font-medium text-[#F59E0B]">Awaiting confirmation</div>
            <div className="mt-1 font-display text-2xl font-bold text-amber-900">
              {awaitingCount}
            </div>
          </div>
        </div>
      </section>

      {/* Main 2-column Requirement Intelligence */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* 1. Confirmed Requirements */}
        <section
          aria-label="Confirmed Requirements"
          className="rounded-2xl border border-slate-200 border-t-2 border-t-[#10B981] bg-white p-5 shadow-lg shadow-slate-200/70"
        >
          <div className="mb-4 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-[#10B981]" aria-hidden="true" />
              <h2 className="font-display text-lg font-bold text-slate-900">
                Confirmed Requirements ({confirmed.length})
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setShowAddForm((v) => !v)}
              className="inline-flex items-center gap-1 rounded-xl border border-[#10B981]/30 bg-[#10B981]/10 px-2.5 py-1.5 text-xs font-semibold text-[#10B981] hover:bg-[#10B981]/20 transition"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Add Requirement
            </button>
          </div>

          <AnimatePresence>
            {showAddForm && (
              <motion.form
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                onSubmit={handleAddSubmit}
                className="mb-4 space-y-2.5 overflow-hidden rounded-xl border border-slate-200 bg-slate-50 p-3.5"
              >
                <input
                  type="text"
                  value={newStatement}
                  onChange={(e) => setNewStatement(e.target.value)}
                  placeholder="Enter confirmed requirement..."
                  aria-label="New confirmed requirement"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-500"
                />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    aria-label="Requirement category"
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-900"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat.replace('_', ' ')}
                      </option>
                    ))}
                  </select>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setShowAddForm(false)}
                      className="rounded-lg px-2.5 py-1 text-xs font-medium text-slate-600 hover:text-slate-900"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="rounded-lg bg-gradient-to-r from-[#10B981] to-[#0D9488] px-3 py-1 text-xs font-semibold text-white hover:brightness-110"
                    >
                      Save
                    </button>
                  </div>
                </div>
              </motion.form>
            )}
          </AnimatePresence>

          {confirmed.length === 0 ? (
            <p className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
              No explicitly confirmed requirements were found. Review unclear or missing items before starting.
            </p>
          ) : (
            <ul className="space-y-3">
              {confirmed.map((req) => {
                const isExpanded = Boolean(expandedIds[req.id]);
                return (
                  <motion.li
                    key={req.id}
                    layout
                    onClick={() => onSelectReq?.(req.id)}
                    className={`rounded-xl border border-l-4 border-l-[#10B981] p-3.5 transition cursor-pointer ${
                      activeReqId === req.id
                        ? 'border-[#2DD4BF] bg-slate-100 ring-1 ring-[#2DD4BF]/50'
                        : 'border-slate-200 bg-slate-50 hover:border-[#14B8A6]/50 hover:bg-slate-50'
                    }`}
                  >
                    <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <StatusBadge
                          type={req.origin === 'added_by_user' ? 'added_by_user' : 'verified'}
                        />
                        {req.polarity === 'exclusion' && <StatusBadge type="exclusion" />}
                        <span className="rounded-md border border-slate-200 bg-slate-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-slate-600">
                          {req.category.replace('_', ' ')}
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleExpand(req.id);
                          }}
                          aria-label={`Toggle details for ${req.statement}`}
                          className="rounded p-1 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                        >
                          <ChevronDown
                            className={`h-3.5 w-3.5 transition-transform ${
                              isExpanded ? 'rotate-180' : ''
                            }`}
                          />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            startEdit(req);
                          }}
                          aria-label={`Edit ${req.statement}`}
                          className="rounded p-1 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteRequirement(req.id);
                          }}
                          aria-label={`Remove ${req.statement}`}
                          className="rounded p-1 text-slate-600 hover:bg-rose-50 hover:text-rose-700"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    {editingId === req.id ? (
                      <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
                        <input
                          type="text"
                          value={editDraft}
                          onChange={(e) => setEditDraft(e.target.value)}
                          className="flex-1 rounded-lg border border-[#14B8A6] bg-white px-2.5 py-1 text-sm text-white"
                        />
                        <button
                          type="button"
                          onClick={() => saveEdit(req.id)}
                          aria-label="Save edit"
                          className="rounded-lg bg-[#10B981] p-1.5 text-white"
                        >
                          <Check className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          aria-label="Cancel edit"
                          className="rounded-lg bg-slate-100 p-1.5 text-slate-600"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ) : (
                      <p className="text-sm font-semibold text-slate-900">{req.statement}</p>
                    )}

                    {req.evidenceQuote && (
                      <p className="mt-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs italic text-slate-600">
                        “{req.evidenceQuote}”
                      </p>
                    )}

                    {isExpanded && req.sourceSpan && (
                      <div className="mt-2 text-[11px] text-slate-500">
                        Verified span: characters {req.sourceSpan.start}–{req.sourceSpan.end} · Priority: {req.priority}
                      </div>
                    )}
                  </motion.li>
                );
              })}
            </ul>
          )}
        </section>

        {/* 2. Unclear Requirements */}
        <section
          aria-label="Unclear Requirements"
          className="rounded-2xl border border-slate-200 border-t-2 border-t-[#F59E0B] bg-white p-5 shadow-lg shadow-slate-200/70"
        >
          <div className="mb-4 flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-[#F59E0B]" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold text-slate-900">
              Unclear &amp; Needs Review ({unclear.length})
            </h2>
          </div>

          {unclear.length === 0 ? (
            <p className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
              No ambiguous or unverified requirements detected.
            </p>
          ) : (
            <ul className="space-y-3">
              {unclear.map((req) => (
                <motion.li
                  key={req.id}
                  layout
                  onClick={() => onSelectReq?.(req.id)}
                  className={`rounded-xl border border-l-4 border-l-[#F59E0B] p-3.5 transition cursor-pointer ${
                    activeReqId === req.id
                      ? 'border-[#2DD4BF] bg-slate-100 ring-1 ring-[#2DD4BF]/50'
                      : 'border-slate-200 bg-slate-50 hover:border-[#F59E0B]/50 hover:bg-slate-50'
                  }`}
                >
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <StatusBadge type={req.status} />
                      <StatusBadge
                        type={req.evidenceStatus === 'verified' ? 'verified' : 'unverified'}
                      />
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onUpdateRequirement(req.id, {
                            status: 'Confirmed',
                            origin: 'added_by_user',
                          });
                        }}
                        className="rounded-lg border border-[#10B981]/35 bg-[#10B981]/10 px-2.5 py-1 text-[11px] font-semibold text-[#10B981] hover:bg-[#10B981]/20 transition"
                      >
                        Approve as Confirmed
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteRequirement(req.id);
                        }}
                        aria-label={`Remove ${req.statement}`}
                        className="rounded p-1 text-slate-600 hover:bg-rose-50 hover:text-rose-700"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <p className="text-sm font-semibold text-slate-900">{req.statement}</p>
                  <p className="mt-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs italic text-slate-600">
                    Original wording: “{req.evidenceQuote}”
                  </p>
                  {req.ambiguityReason && (
                    <p className="mt-2 text-xs text-amber-800">
                      <span className="font-semibold text-[#F59E0B]">Why unclear:</span>{' '}
                      {req.ambiguityReason}
                    </p>
                  )}
                  {req.clarificationQuestion && (
                    <p className="mt-1 text-xs text-slate-600">
                      <span className="font-semibold text-teal-700">Suggested question:</span>{' '}
                      {req.clarificationQuestion}
                    </p>
                  )}
                </motion.li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* 3. Missing Decisions & 4. Ambiguity Detector */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section
          aria-label="Missing Decisions"
          className="rounded-2xl border border-slate-200 border-t-2 border-t-[#FB7185] bg-white p-5 shadow-lg shadow-slate-200/70"
        >
          <div className="mb-4 flex items-center gap-2">
            <HelpCircle className="h-5 w-5 text-[#FB7185]" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold text-slate-900">
              Missing Decisions ({missing.length})
            </h2>
          </div>

          {missing.length === 0 ? (
            <p className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
              All context-relevant decisions have been addressed.
            </p>
          ) : (
            <ul className="space-y-3">
              {missing.map((gap) => (
                <li
                  key={gap.id}
                  className="rounded-xl border border-slate-200 border-l-4 border-l-[#FB7185] bg-slate-50 p-3.5 transition hover:border-[#FB7185]/50"
                >
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <StatusBadge type="Missing" />
                      <StatusBadge type={gap.priority} />
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setResolvingGapId(gap.id);
                        setGapResolutionText('');
                      }}
                      className="rounded-lg border border-[#0D9488]/40 bg-[#0D9488]/15 px-2.5 py-1 text-xs font-semibold text-rose-800 hover:bg-[#0D9488]/30 transition"
                    >
                      Resolve Decision
                    </button>
                  </div>
                  <p className="text-sm font-semibold text-slate-900">{gap.title}</p>
                  <p className="mt-1 text-xs text-slate-600">{gap.reason}</p>

                  {resolvingGapId === gap.id && (
                    <div className="mt-3 flex gap-2">
                      <input
                        type="text"
                        value={gapResolutionText}
                        onChange={(e) => setGapResolutionText(e.target.value)}
                        placeholder={`Enter confirmed answer for ${gap.title}...`}
                        className="flex-1 rounded-lg border border-[#FB7185] bg-white px-2.5 py-1.5 text-xs text-white"
                      />
                      <button
                        type="button"
                        onClick={() => submitGapResolution(gap)}
                        className="rounded-lg bg-gradient-to-r from-[#10B981] to-[#0D9488] px-3 py-1.5 text-xs font-bold text-white"
                      >
                        Add
                      </button>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Ambiguity Detector */}
        <section
          aria-label="Ambiguity Detector"
          className="rounded-2xl border border-slate-200 border-t-2 border-t-[#2DD4BF] bg-white p-5 shadow-lg shadow-slate-200/70"
        >
          <div className="mb-4 flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-teal-700" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold text-slate-900">
              Ambiguity Detector ({ambiguities.length})
            </h2>
          </div>

          {ambiguities.length === 0 ? (
            <p className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
              No subjective buzzwords (e.g. “modern”, “quickly”, “ASAP”) were detected in the request.
            </p>
          ) : (
            <ul className="space-y-3">
              {ambiguities.map((flag) => (
                <li
                  key={flag.id}
                  className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 transition hover:border-[#2DD4BF]/50"
                >
                  <div className="mb-1.5 flex items-center gap-2">
                    <span className="rounded-md border border-[#F59E0B]/30 bg-[#F59E0B]/15 px-2 py-0.5 text-xs font-bold text-[#F59E0B]">
                      “{flag.matchedText}”
                    </span>
                    <span className="text-xs font-medium text-slate-500">Vague expression</span>
                  </div>
                  <p className="text-xs text-slate-900">{flag.reason}</p>
                  <p className="mt-1.5 text-xs text-slate-600">
                    <span className="font-semibold text-teal-700">Ask:</span>{' '}
                    {flag.suggestedQuestion}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
