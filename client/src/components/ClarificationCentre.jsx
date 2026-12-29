import { useState } from 'react';
import { motion } from 'framer-motion';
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
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      aria-label="Client Clarification Centre"
      className="rounded-2xl border border-[#293650] bg-[#151D33] p-5 shadow-lg shadow-black/20"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#C084FC]/35 bg-[#7C3AED]/15 text-[#C084FC]">
            <MessageSquareQuote className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-display text-lg font-bold text-[#F8FAFC]">
              Client Clarification Centre ({questions.length})
            </h2>
            <p className="text-xs text-[#A1AFC4]">
              Prioritised questions ready to copy and send. Edit any question before copying.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-xl border border-[#293650] bg-[#0B1020] p-0.5">
            {['ALL', 'HIGH', 'MEDIUM', 'LOW'].map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPriorityFilter(p)}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                  priorityFilter === p
                    ? 'bg-[#2563EB] text-white'
                    : 'text-[#A1AFC4] hover:text-white'
                }`}
              >
                {p}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleCopyAll}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#C084FC] px-3.5 py-2 text-xs font-bold text-white shadow-md shadow-[#7C3AED]/20 hover:brightness-110 transition"
          >
            {copiedAll ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copiedAll ? 'All Questions Copied!' : 'Copy All Questions'}
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <p className="rounded-xl border border-[#293650] bg-[#111827] p-4 text-sm text-[#A1AFC4]">
          {questions.length === 0
            ? 'No open clarification questions remain.'
            : `No ${priorityFilter} priority questions.`}
        </p>
      ) : (
        <ul className="space-y-3">
          {filtered.map((q) => (
            <li
              key={q.id}
              className="rounded-xl border border-[#293650] bg-[#111827] p-3.5 transition hover:border-[#7C3AED]/50"
            >
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge type={q.priority} />
                  <span className="text-xs font-medium text-[#A1AFC4]">
                    Addresses <strong className="text-[#F8FAFC]">{q.targetType}</strong>:{' '}
                    {q.targetTitle}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopySingle(q)}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#293650] bg-[#1B2740] px-2.5 py-1 text-xs font-semibold text-[#F8FAFC] hover:border-[#22D3EE] transition"
                >
                  {copiedId === q.id ? (
                    <Check className="h-3 w-3 text-[#34D399]" />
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
                className="w-full rounded-lg border border-[#293650] bg-[#0B1020] p-2.5 text-sm text-[#F8FAFC] focus:border-[#22D3EE]"
              />
            </li>
          ))}
        </ul>
      )}
    </motion.section>
  );
}
