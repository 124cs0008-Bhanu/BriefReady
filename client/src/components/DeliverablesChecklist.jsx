import { useState } from 'react';
import { motion } from 'framer-motion';
import { ListChecks, Plus, Trash2, Copy, Check } from 'lucide-react';
import { StatusBadge } from './StatusBadge.jsx';

export function DeliverablesChecklist({
  deliverables,
  onToggle,
  onUpdate,
  onDelete,
  onAdd,
  onCopyChecklist,
}) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [copied, setCopied] = useState(false);

  const completedCount = deliverables.filter((d) => d.completed).length;
  const pct = deliverables.length > 0 ? Math.round((completedCount / deliverables.length) * 100) : 0;

  function handleAdd(e) {
    e.preventDefault();
    if (!title.trim()) return;
    onAdd({
      title: title.trim(),
      description: description.trim() || 'User-defined deliverable',
    });
    setTitle('');
    setDescription('');
  }

  async function triggerCopy() {
    await onCopyChecklist();
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      aria-label="Deliverables Checklist"
      className="rounded-2xl border border-[#293650] bg-[#151D33] p-5 shadow-lg shadow-black/20"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#34D399]/30 bg-[#34D399]/10 text-[#34D399]">
            <ListChecks className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-display text-lg font-bold text-[#F8FAFC]">
              Deliverables Checklist ({deliverables.length})
            </h2>
            <p className="text-xs text-[#A1AFC4]">
              {completedCount} of {deliverables.length} marked complete ({pct}%)
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={triggerCopy}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#293650] bg-[#1B2740] px-3 py-1.5 text-xs font-semibold text-[#F8FAFC] hover:border-[#22D3EE] transition"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-[#34D399]" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? 'Copied!' : 'Copy Checklist'}
        </button>
      </div>

      {/* Animated Progress Bar */}
      <div className="mb-4 h-2 w-full overflow-hidden rounded-full border border-[#293650] bg-[#0B1020]">
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-[#22D3EE] to-[#2563EB]"
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.3 }}
        />
      </div>

      <ul className="space-y-2.5">
        {deliverables.map((del) => (
          <li
            key={del.id}
            className={`flex items-start gap-3 rounded-xl border p-3 transition ${
              del.completed
                ? 'border-[#34D399]/30 bg-[#34D399]/5'
                : 'border-[#293650] bg-[#111827] hover:border-[#3B82F6]/40'
            }`}
          >
            <input
              type="checkbox"
              checked={Boolean(del.completed)}
              onChange={() => onToggle(del.id)}
              aria-label={`Mark ${del.title} complete`}
              className="mt-1 h-4 w-4 rounded border-[#293650] bg-[#0B1020] accent-[#34D399] cursor-pointer"
            />
            <div className="flex-1 space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  value={del.title}
                  onChange={(e) => onUpdate(del.id, { title: e.target.value })}
                  aria-label="Deliverable title"
                  className={`flex-1 rounded border border-transparent bg-transparent px-1 py-0.5 text-sm font-semibold focus:border-[#3B82F6] focus:bg-[#0B1020] ${
                    del.completed ? 'line-through text-[#718096]' : 'text-[#F8FAFC]'
                  }`}
                />
                <StatusBadge
                  type={
                    del.origin === 'added_by_user'
                      ? 'added_by_user'
                      : del.confirmed
                        ? 'Confirmed'
                        : 'suggested_by_ai'
                  }
                />
              </div>
              <input
                type="text"
                value={del.description}
                onChange={(e) => onUpdate(del.id, { description: e.target.value })}
                aria-label="Deliverable description"
                className="w-full rounded border border-transparent bg-transparent px-1 py-0.5 text-xs text-[#A1AFC4] focus:border-[#3B82F6] focus:bg-[#0B1020]"
              />
            </div>
            <button
              type="button"
              onClick={() => onDelete(del.id)}
              aria-label={`Remove deliverable ${del.title}`}
              className="rounded p-1 text-[#718096] hover:bg-rose-500/20 hover:text-rose-300 transition"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </li>
        ))}
      </ul>

      <form onSubmit={handleAdd} className="mt-4 flex flex-wrap gap-2">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="New deliverable title..."
          aria-label="New deliverable title"
          className="min-w-[180px] flex-1 rounded-xl border border-[#293650] bg-[#0B1020] px-3 py-2 text-xs text-[#F8FAFC] placeholder:text-[#718096]"
        />
        <input
          type="text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Description..."
          aria-label="New deliverable description"
          className="min-w-[200px] flex-1 rounded-xl border border-[#293650] bg-[#0B1020] px-3 py-2 text-xs text-[#F8FAFC] placeholder:text-[#718096]"
        />
        <button
          type="submit"
          className="inline-flex items-center gap-1 rounded-xl border border-[#3B82F6]/40 bg-[#2563EB]/20 px-3.5 py-2 text-xs font-semibold text-[#93C5FD] hover:bg-[#2563EB]/30 transition"
        >
          <Plus className="h-3.5 w-3.5" /> Add Deliverable
        </button>
      </form>
    </motion.section>
  );
}
