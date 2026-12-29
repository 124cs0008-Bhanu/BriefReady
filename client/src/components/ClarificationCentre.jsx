import { useState } from 'react';
import { MessageSquareQuote, Copy, Check } from 'lucide-react';
import { StatusBadge } from './StatusBadge.jsx';

export function ClarificationCentre({
  questions,
  onUpdateQuestion,
  onCopyOne,
  onCopyAll,
}) {
  const [copiedId, setCopiedId] = useState(null);
  const [copiedAll, setCopiedAll] = useState(false);
  const [priorityFilter, setPriorityFilter] = useState('ALL');

  const filtered =
    priorityFilter === 'ALL'
      ? questions
      : questions.filter((q) => q.priority === priorityFilter);

  async function handleCopySingle(q) {
    await onCopyOne(q.question);
    setCopiedId(q.id);
    setTimeout(() => setCopiedId(null), 1800);
  }

  async function handleCopyAll() {
    await onCopyAll();
    setCopiedAll(true);
    setTimeout(() => setCopiedAll(false), 2000);
  }

  return (
    <section
      aria-label="Client Clarification Centre"
      className="animate-fade-up rounded-2xl border border-[#E5E1C3] bg-white p-5 shadow-sm"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#F2F1FF] text-[#2D286B]">
            <MessageSquareQuote className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-display text-lg font-bold text-[#1C1C22]">
              Client Clarification Centre ({questions.length})
            </h2>
            <p className="text-xs text-[#52525E]">
              Prioritised questions ready to copy and send. Edit any question before copying.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-xl border border-[#E5E1C3] bg-[#FFFDF5] p-0.5">
            {['ALL', 'HIGH', 'MEDIUM', 'LOW'].map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPriorityFilter(p)}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                  priorityFilter === p
                    ? 'bg-[#1C1C22] text-[#FDFBD4]'
                    : 'text-[#52525E] hover:text-[#1C1C22]'
                }`}
              >
                {p}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleCopyAll}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#C1BFFF] px-3.5 py-2 text-xs font-bold text-[#1C1C22] hover:brightness-95 transition"
          >
            {copiedAll ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copiedAll ? 'All Questions Copied!' : 'Copy All Questions'}
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <p className="rounded-xl bg-[#FFFDF5] p-4 text-sm text-[#52525E]">
          {questions.length === 0
            ? 'No open clarification questions remain.'
            : `No ${priorityFilter} priority questions.`}
        </p>
      ) : (
        <ul className="space-y-3">
          {filtered.map((q) => (
            <li
              key={q.id}
              className="rounded-xl border border-[#E5E1C3] bg-[#FFFDF5] p-3.5 transition hover:border-[#C1BFFF]"
            >
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge type={q.priority} />
                  <span className="text-xs font-medium text-[#52525E]">
                    Addresses <strong className="text-[#1C1C22]">{q.targetType}</strong>: {q.targetTitle}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopySingle(q)}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#E5E1C3] bg-white px-2.5 py-1 text-xs font-semibold text-[#1C1C22] hover:border-[#CF6DFC] transition"
                >
                  {copiedId === q.id ? (
                    <Check className="h-3 w-3 text-emerald-700" />
                  ) : (
                    <Copy className="h-3 w-3" />
                  )}
                  {copiedId === q.id ? 'Copied' : 'Copy'}
                </button>
              </div>
              <textarea
                rows={2}
                value={q.question}
                onChange={(e) => onUpdateQuestion(q.id, e.target.value)}
                aria-label={`Clarification question for ${q.targetTitle}`}
                className="w-full rounded-lg border border-[#E5E1C3] bg-white p-2.5 text-sm text-[#1C1C22] focus:border-[#CF6DFC]"
              />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
