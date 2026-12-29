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
        className="rounded-2xl border border-[#293650] bg-[#151D33]/90 p-5 shadow-lg shadow-black/20"
      >
        <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-[#22D3EE]" aria-hidden="true" />
            <h2 className="font-display text-sm font-bold uppercase tracking-wider text-[#F8FAFC]">
              Scope Integrity &amp; Provenance
            </h2>
          </div>
          <span className="rounded-full border border-[#3B82F6]/40 bg-[#2563EB]/15 px-3 py-1 text-xs font-semibold text-[#93C5FD]">
            Detected Type: {analysis.projectType.replace('_', ' ').toUpperCase()}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-[#293650] bg-[#111827] p-3">
            <div className="text-[11px] font-medium text-[#A1AFC4]">Extracted from client</div>
            <div className="mt-1 font-display text-2xl font-bold text-[#F8FAFC]">
              {extractedCount}
            </div>
          </div>
          <div className="rounded-xl border border-[#7C3AED]/30 bg-[#7C3AED]/10 p-3">
            <div className="text-[11px] font-medium text-[#C084FC]">Suggested by AI</div>
            <div className="mt-1 font-display text-2xl font-bold text-[#E9D5FF]">
              {aiSuggestedDeliverables}
            </div>
          </div>
          <div className="rounded-xl border border-[#2563EB]/35 bg-[#2563EB]/10 p-3">
            <div className="text-[11px] font-medium text-[#60A5FA]">Added by user</div>
            <div className="mt-1 font-display text-2xl font-bold text-[#DBEAFE]">
              {userAddedCount}
            </div>
          </div>
          <div className="rounded-xl border border-[#FBBF24]/30 bg-[#FBBF24]/10 p-3">
            <div className="text-[11px] font-medium text-[#FBBF24]">Awaiting confirmation</div>
            <div className="mt-1 font-display text-2xl font-bold text-[#FEF3C7]">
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
          className="rounded-2xl border border-[#293650] border-t-2 border-t-[#34D399] bg-[#151D33] p-5 shadow-lg shadow-black/20"
        >
          <div className="mb-4 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-[#34D399]" aria-hidden="true" />
              <h2 className="font-display text-lg font-bold text-[#F8FAFC]">
                Confirmed Requirements ({confirmed.length})
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setShowAddForm((v) => !v)}
              className="inline-flex items-center gap-1 rounded-xl border border-[#34D399]/30 bg-[#34D399]/10 px-2.5 py-1.5 text-xs font-semibold text-[#34D399] hover:bg-[#34D399]/20 transition"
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
                className="mb-4 space-y-2.5 overflow-hidden rounded-xl border border-[#293650] bg-[#111827] p-3.5"
              >
                <input
                  type="text"
                  value={newStatement}
                  onChange={(e) => setNewStatement(e.target.value)}
                  placeholder="Enter confirmed requirement..."
                  aria-label="New confirmed requirement"
                  className="w-full rounded-lg border border-[#293650] bg-[#0B1020] px-3 py-2 text-sm text-[#F8FAFC] placeholder:text-[#718096]"
                />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    aria-label="Requirement category"
                    className="rounded-lg border border-[#293650] bg-[#0B1020] px-2.5 py-1.5 text-xs font-medium text-[#F8FAFC]"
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
                      className="rounded-lg px-2.5 py-1 text-xs font-medium text-[#A1AFC4] hover:text-white"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="rounded-lg bg-gradient-to-r from-[#2563EB] to-[#7C3AED] px-3 py-1 text-xs font-semibold text-white hover:brightness-110"
                    >
                      Save
                    </button>
                  </div>
                </div>
              </motion.form>
            )}
          </AnimatePresence>

          {confirmed.length === 0 ? (
            <p className="rounded-xl border border-[#293650] bg-[#111827] p-4 text-sm text-[#A1AFC4]">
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
                    className={`rounded-xl border border-l-4 border-l-[#34D399] p-3.5 transition cursor-pointer ${
                      activeReqId === req.id
                        ? 'border-[#22D3EE] bg-[#1B2740] ring-1 ring-[#22D3EE]/50'
                        : 'border-[#293650] bg-[#111827] hover:border-[#3B82F6]/50 hover:bg-[#162038]'
                    }`}
                  >
                    <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <StatusBadge
                          type={req.origin === 'added_by_user' ? 'added_by_user' : 'verified'}
                        />
                        {req.polarity === 'exclusion' && <StatusBadge type="exclusion" />}
                        <span className="rounded-md border border-[#293650] bg-[#1B2740] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#A1AFC4]">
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
                          className="rounded p-1 text-[#A1AFC4] hover:bg-[#1B2740] hover:text-white"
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
                          className="rounded p-1 text-[#A1AFC4] hover:bg-[#1B2740] hover:text-white"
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
                          className="rounded p-1 text-[#A1AFC4] hover:bg-rose-500/20 hover:text-rose-300"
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
                          className="flex-1 rounded-lg border border-[#3B82F6] bg-[#0B1020] px-2.5 py-1 text-sm text-white"
                        />
                        <button
                          type="button"
                          onClick={() => saveEdit(req.id)}
                          aria-label="Save edit"
                          className="rounded-lg bg-[#2563EB] p-1.5 text-white"
                        >
                          <Check className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          aria-label="Cancel edit"
                          className="rounded-lg bg-[#1B2740] p-1.5 text-[#A1AFC4]"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ) : (
                      <p className="text-sm font-semibold text-[#F8FAFC]">{req.statement}</p>
                    )}

                    {req.evidenceQuote && (
                      <p className="mt-2 rounded-lg border border-[#293650] bg-[#0B1020]/70 px-3 py-1.5 text-xs italic text-[#A1AFC4]">
                        “{req.evidenceQuote}”
                      </p>
                    )}

                    {isExpanded && req.sourceSpan && (
                      <div className="mt-2 text-[11px] text-[#718096]">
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
          className="rounded-2xl border border-[#293650] border-t-2 border-t-[#FBBF24] bg-[#151D33] p-5 shadow-lg shadow-black/20"
        >
          <div className="mb-4 flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-[#FBBF24]" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold text-[#F8FAFC]">
              Unclear &amp; Needs Review ({unclear.length})
            </h2>
          </div>

          {unclear.length === 0 ? (
            <p className="rounded-xl border border-[#293650] bg-[#111827] p-4 text-sm text-[#A1AFC4]">
              No ambiguous or unverified requirements detected.
            </p>
          ) : (
            <ul className="space-y-3">
              {unclear.map((req) => (
                <motion.li
                  key={req.id}
                  layout
                  onClick={() => onSelectReq?.(req.id)}
                  className={`rounded-xl border border-l-4 border-l-[#FBBF24] p-3.5 transition cursor-pointer ${
                    activeReqId === req.id
                      ? 'border-[#22D3EE] bg-[#1B2740] ring-1 ring-[#22D3EE]/50'
                      : 'border-[#293650] bg-[#111827] hover:border-[#FBBF24]/50 hover:bg-[#162038]'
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
                        className="rounded-lg border border-[#34D399]/35 bg-[#34D399]/10 px-2.5 py-1 text-[11px] font-semibold text-[#34D399] hover:bg-[#34D399]/20 transition"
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
                        className="rounded p-1 text-[#A1AFC4] hover:bg-rose-500/20 hover:text-rose-300"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <p className="text-sm font-semibold text-[#F8FAFC]">{req.statement}</p>
                  <p className="mt-1.5 rounded-lg border border-[#293650] bg-[#0B1020]/70 px-3 py-1.5 text-xs italic text-[#A1AFC4]">
                    Original wording: “{req.evidenceQuote}”
                  </p>
                  {req.ambiguityReason && (
                    <p className="mt-2 text-xs text-[#FDE68A]">
                      <span className="font-semibold text-[#FBBF24]">Why unclear:</span>{' '}
                      {req.ambiguityReason}
                    </p>
                  )}
                  {req.clarificationQuestion && (
                    <p className="mt-1 text-xs text-[#A1AFC4]">
                      <span className="font-semibold text-[#22D3EE]">Suggested question:</span>{' '}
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
          className="rounded-2xl border border-[#293650] border-t-2 border-t-[#C084FC] bg-[#151D33] p-5 shadow-lg shadow-black/20"
        >
          <div className="mb-4 flex items-center gap-2">
            <HelpCircle className="h-5 w-5 text-[#C084FC]" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold text-[#F8FAFC]">
              Missing Decisions ({missing.length})
            </h2>
          </div>

          {missing.length === 0 ? (
            <p className="rounded-xl border border-[#293650] bg-[#111827] p-4 text-sm text-[#A1AFC4]">
              All context-relevant decisions have been addressed.
            </p>
          ) : (
            <ul className="space-y-3">
              {missing.map((gap) => (
                <li
                  key={gap.id}
                  className="rounded-xl border border-[#293650] border-l-4 border-l-[#C084FC] bg-[#111827] p-3.5 transition hover:border-[#C084FC]/50"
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
                      className="rounded-lg border border-[#7C3AED]/40 bg-[#7C3AED]/15 px-2.5 py-1 text-xs font-semibold text-[#E9D5FF] hover:bg-[#7C3AED]/30 transition"
                    >
                      Resolve Decision
                    </button>
                  </div>
                  <p className="text-sm font-semibold text-[#F8FAFC]">{gap.title}</p>
                  <p className="mt-1 text-xs text-[#A1AFC4]">{gap.reason}</p>

                  {resolvingGapId === gap.id && (
                    <div className="mt-3 flex gap-2">
                      <input
                        type="text"
                        value={gapResolutionText}
                        onChange={(e) => setGapResolutionText(e.target.value)}
                        placeholder={`Enter confirmed answer for ${gap.title}...`}
                        className="flex-1 rounded-lg border border-[#C084FC] bg-[#0B1020] px-2.5 py-1.5 text-xs text-white"
                      />
                      <button
                        type="button"
                        onClick={() => submitGapResolution(gap)}
                        className="rounded-lg bg-gradient-to-r from-[#2563EB] to-[#7C3AED] px-3 py-1.5 text-xs font-bold text-white"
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
          className="rounded-2xl border border-[#293650] border-t-2 border-t-[#22D3EE] bg-[#151D33] p-5 shadow-lg shadow-black/20"
        >
          <div className="mb-4 flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-[#22D3EE]" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold text-[#F8FAFC]">
              Ambiguity Detector ({ambiguities.length})
            </h2>
          </div>

          {ambiguities.length === 0 ? (
            <p className="rounded-xl border border-[#293650] bg-[#111827] p-4 text-sm text-[#A1AFC4]">
              No subjective buzzwords (e.g. “modern”, “quickly”, “ASAP”) were detected in the request.
            </p>
          ) : (
            <ul className="space-y-3">
              {ambiguities.map((flag) => (
                <li
                  key={flag.id}
                  className="rounded-xl border border-[#293650] bg-[#111827] p-3.5 transition hover:border-[#22D3EE]/50"
                >
                  <div className="mb-1.5 flex items-center gap-2">
                    <span className="rounded-md border border-[#FBBF24]/30 bg-[#FBBF24]/15 px-2 py-0.5 text-xs font-bold text-[#FBBF24]">
                      “{flag.matchedText}”
                    </span>
                    <span className="text-xs font-medium text-[#718096]">Vague expression</span>
                  </div>
                  <p className="text-xs text-[#F8FAFC]">{flag.reason}</p>
                  <p className="mt-1.5 text-xs text-[#A1AFC4]">
                    <span className="font-semibold text-[#22D3EE]">Ask:</span>{' '}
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
