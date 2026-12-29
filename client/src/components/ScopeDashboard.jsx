import { useState } from 'react';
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
      {/* Scope Integrity Panel */}
      <section
        aria-label="Scope Integrity Panel"
        className="rounded-2xl border border-[#E5E1C3] bg-white p-5 shadow-xs"
      >
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-[#52525E]" aria-hidden="true" />
            <h2 className="font-display text-base font-bold text-[#1C1C22]">
              Scope Integrity &amp; Provenance
            </h2>
          </div>
          <span className="rounded-full bg-[#FDFBD4] px-3 py-1 text-xs font-semibold text-[#1C1C22] border border-[#E5E1C3]">
            Detected Type: {analysis.projectType.replace('_', ' ').toUpperCase()}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-[#E5E1C3] bg-[#FFFDF5] p-3">
            <div className="text-xs font-medium text-[#52525E]">Extracted from client</div>
            <div className="mt-1 font-display text-2xl font-bold text-[#1C1C22]">
              {extractedCount}
            </div>
          </div>
          <div className="rounded-xl border border-[#C1BFFF] bg-[#F6F5FF] p-3">
            <div className="text-xs font-medium text-[#2D286B]">Suggested by AI</div>
            <div className="mt-1 font-display text-2xl font-bold text-[#2D286B]">
              {aiSuggestedDeliverables}
            </div>
          </div>
          <div className="rounded-xl border border-[#BDB96A] bg-[#F6F8E8] p-3">
            <div className="text-xs font-medium text-[#2F3310]">Added by user</div>
            <div className="mt-1 font-display text-2xl font-bold text-[#2F3310]">
              {userAddedCount}
            </div>
          </div>
          <div className="rounded-xl border border-[#CF6DFC] bg-[#FDF5FF] p-3">
            <div className="text-xs font-medium text-[#5B137A]">Awaiting confirmation</div>
            <div className="mt-1 font-display text-2xl font-bold text-[#5B137A]">
              {awaitingCount}
            </div>
          </div>
        </div>
      </section>

      {/* Main 2-column Intelligence Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* 1. Confirmed Requirements */}
        <section
          aria-label="Confirmed Requirements"
          className="rounded-2xl border border-[#BDB96A] bg-white p-5 shadow-xs"
        >
          <div className="mb-4 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-[#6D6924]" aria-hidden="true" />
              <h2 className="font-display text-lg font-bold text-[#1C1C22]">
                Confirmed Requirements ({confirmed.length})
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setShowAddForm((v) => !v)}
              className="inline-flex items-center gap-1 rounded-lg border border-[#BDB96A] bg-[#EEF2D6] px-2.5 py-1.5 text-xs font-semibold text-[#2F3310] hover:bg-[#e4eac2] transition"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Add Requirement
            </button>
          </div>

          {showAddForm && (
            <form
              onSubmit={handleAddSubmit}
              className="mb-4 space-y-2 rounded-xl border border-[#E5E1C3] bg-[#FFFDF5] p-3"
            >
              <input
                type="text"
                value={newStatement}
                onChange={(e) => setNewStatement(e.target.value)}
                placeholder="Enter confirmed requirement..."
                aria-label="New confirmed requirement"
                className="w-full rounded-lg border border-[#E5E1C3] bg-white px-3 py-2 text-sm text-[#1C1C22]"
              />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  aria-label="Requirement category"
                  className="rounded-lg border border-[#E5E1C3] bg-white px-2.5 py-1.5 text-xs font-medium text-[#1C1C22]"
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
                    className="rounded-lg px-2.5 py-1 text-xs font-medium text-[#52525E] hover:bg-stone-100"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded-lg bg-[#1C1C22] px-3 py-1 text-xs font-semibold text-white hover:opacity-90"
                  >
                    Save
                  </button>
                </div>
              </div>
            </form>
          )}

          {confirmed.length === 0 ? (
            <p className="rounded-xl bg-[#FFFDF5] p-4 text-sm text-[#52525E]">
              No explicitly confirmed requirements were found. Review unclear or missing items before starting.
            </p>
          ) : (
            <ul className="space-y-3">
              {confirmed.map((req) => (
                <li
                  key={req.id}
                  onClick={() => onSelectReq?.(req.id)}
                  className={`rounded-xl border p-3.5 transition cursor-pointer ${
                    activeReqId === req.id
                      ? 'border-[#CF6DFC] bg-[#FFFDF5] ring-1 ring-[#CF6DFC]'
                      : 'border-[#E5E1C3] bg-[#FFFDF5] hover:border-[#BDB96A]'
                  }`}
                >
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <StatusBadge type={req.origin === 'added_by_user' ? 'added_by_user' : 'verified'} />
                      {req.polarity === 'exclusion' && <StatusBadge type="exclusion" />}
                      <span className="rounded-md bg-stone-100 px-2 py-0.5 text-[11px] font-medium uppercase tracking-wider text-stone-700">
                        {req.category.replace('_', ' ')}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          startEdit(req);
                        }}
                        aria-label={`Edit ${req.statement}`}
                        className="rounded p-1 text-[#52525E] hover:bg-stone-200/60"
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
                        className="rounded p-1 text-[#52525E] hover:bg-rose-100 hover:text-rose-700"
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
                        className="flex-1 rounded-lg border border-[#BDB96A] bg-white px-2.5 py-1 text-sm"
                      />
                      <button
                        type="button"
                        onClick={() => saveEdit(req.id)}
                        aria-label="Save edit"
                        className="rounded-lg bg-[#1C1C22] p-1.5 text-white"
                      >
                        <Check className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        aria-label="Cancel edit"
                        className="rounded-lg bg-stone-200 p-1.5 text-stone-700"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ) : (
                    <p className="text-sm font-semibold text-[#1C1C22]">{req.statement}</p>
                  )}

                  {req.evidenceQuote && (
                    <p className="mt-2 border-l-2 border-[#BDB96A] pl-2.5 text-xs italic text-[#52525E]">
                      “{req.evidenceQuote}”
                    </p>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* 2. Unclear Requirements */}
        <section
          aria-label="Unclear Requirements"
          className="rounded-2xl border border-[#C1BFFF] bg-white p-5 shadow-xs"
        >
          <div className="mb-4 flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-[#4B44B2]" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold text-[#1C1C22]">
              Unclear &amp; Needs Review ({unclear.length})
            </h2>
          </div>

          {unclear.length === 0 ? (
            <p className="rounded-xl bg-[#F6F5FF] p-4 text-sm text-[#52525E]">
              No ambiguous or unverified requirements detected.
            </p>
          ) : (
            <ul className="space-y-3">
              {unclear.map((req) => (
                <li
                  key={req.id}
                  onClick={() => onSelectReq?.(req.id)}
                  className={`rounded-xl border p-3.5 transition cursor-pointer ${
                    activeReqId === req.id
                      ? 'border-[#CF6DFC] bg-[#F6F5FF] ring-1 ring-[#CF6DFC]'
                      : 'border-[#C1BFFF]/70 bg-[#FAF9FF] hover:border-[#C1BFFF]'
                  }`}
                >
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <StatusBadge type={req.status} />
                      <StatusBadge type={req.evidenceStatus === 'verified' ? 'verified' : 'unverified'} />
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
                        className="rounded-lg border border-[#BDB96A] bg-[#EEF2D6] px-2 py-0.5 text-[11px] font-semibold text-[#2F3310] hover:bg-[#e3e9bf]"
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
                        className="rounded p-1 text-[#52525E] hover:bg-rose-100 hover:text-rose-700"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <p className="text-sm font-semibold text-[#1C1C22]">{req.statement}</p>
                  <p className="mt-1.5 border-l-2 border-[#C1BFFF] pl-2.5 text-xs italic text-[#52525E]">
                    Original wording: “{req.evidenceQuote}”
                  </p>
                  {req.ambiguityReason && (
                    <p className="mt-2 text-xs text-[#2D286B]">
                      <span className="font-semibold">Why unclear:</span> {req.ambiguityReason}
                    </p>
                  )}
                  {req.clarificationQuestion && (
                    <p className="mt-1 text-xs text-[#52525E]">
                      <span className="font-semibold text-[#1C1C22]">Suggested question:</span>{' '}
                      {req.clarificationQuestion}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* 3. Missing Decisions & 4. Ambiguity Detector */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section
          aria-label="Missing Decisions"
          className="rounded-2xl border border-[#CF6DFC]/60 bg-white p-5 shadow-xs"
        >
          <div className="mb-4 flex items-center gap-2">
            <HelpCircle className="h-5 w-5 text-[#8A1BBF]" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold text-[#1C1C22]">
              Missing Decisions ({missing.length})
            </h2>
          </div>

          {missing.length === 0 ? (
            <p className="rounded-xl bg-[#FDF5FF] p-4 text-sm text-[#52525E]">
              All context-relevant decisions have been addressed.
            </p>
          ) : (
            <ul className="space-y-3">
              {missing.map((gap) => (
                <li
                  key={gap.id}
                  className="rounded-xl border border-[#E5E1C3] bg-[#FFFDF5] p-3.5"
                >
                  <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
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
                      className="rounded-lg border border-[#E5E1C3] bg-white px-2.5 py-1 text-xs font-semibold text-[#1C1C22] hover:border-[#CF6DFC]"
                    >
                      Resolve Decision
                    </button>
                  </div>
                  <p className="text-sm font-semibold text-[#1C1C22]">{gap.title}</p>
                  <p className="mt-1 text-xs text-[#52525E]">{gap.reason}</p>

                  {resolvingGapId === gap.id && (
                    <div className="mt-2.5 flex gap-2">
                      <input
                        type="text"
                        value={gapResolutionText}
                        onChange={(e) => setGapResolutionText(e.target.value)}
                        placeholder={`Enter confirmed answer for ${gap.title}...`}
                        className="flex-1 rounded-lg border border-[#CF6DFC] bg-white px-2.5 py-1.5 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => submitGapResolution(gap)}
                        className="rounded-lg bg-[#CF6DFC] px-3 py-1.5 text-xs font-bold text-[#1C1C22]"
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
          className="rounded-2xl border border-[#E5E1C3] bg-white p-5 shadow-xs"
        >
          <div className="mb-4 flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-[#4B44B2]" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold text-[#1C1C22]">
              Ambiguity Detector ({ambiguities.length})
            </h2>
          </div>

          {ambiguities.length === 0 ? (
            <p className="rounded-xl bg-[#FFFDF5] p-4 text-sm text-[#52525E]">
              No subjective buzzwords (e.g. “modern”, “quickly”, “ASAP”) were detected in the request.
            </p>
          ) : (
            <ul className="space-y-3">
              {ambiguities.map((flag) => (
                <li
                  key={flag.id}
                  className="rounded-xl border border-[#C1BFFF] bg-[#FAF9FF] p-3.5"
                >
                  <div className="mb-1 flex items-center gap-2">
                    <span className="rounded-md bg-[#C1BFFF]/50 px-2 py-0.5 text-xs font-bold text-[#1C1C22]">
                      “{flag.matchedText}”
                    </span>
                    <span className="text-xs font-medium text-[#52525E]">Vague expression</span>
                  </div>
                  <p className="text-xs text-[#1C1C22]">{flag.reason}</p>
                  <p className="mt-1.5 text-xs text-[#52525E]">
                    <span className="font-semibold text-[#2D286B]">Ask:</span> {flag.suggestedQuestion}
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
