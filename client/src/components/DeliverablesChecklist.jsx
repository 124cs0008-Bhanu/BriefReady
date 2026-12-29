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
      className="rounded-2xl border border-[#27272A] bg-[#141418] p-5 shadow-lg shadow-black/20"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#10B981]/30 bg-[#10B981]/10 text-[#10B981]">
            <ListChecks className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-display text-lg font-bold text-[#FAFAFA]">
              Deliverables Checklist ({deliverables.length})
            </h2>
            <p className="text-xs text-[#A1A1AA]">
              {completedCount} of {deliverables.length} marked complete ({pct}%)
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={triggerCopy}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#27272A] bg-[#1C1C22] px-3 py-1.5 text-xs font-semibold text-[#FAFAFA] hover:border-[#2DD4BF] transition"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-[#10B981]" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? 'Copied!' : 'Copy Checklist'}
        </button>
      </div>

      {/* Animated Progress Bar */}
      <div className="mb-4 h-2 w-full overflow-hidden rounded-full border border-[#27272A] bg-[#09090B]">
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-[#2DD4BF] to-[#10B981]"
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
                ? 'border-[#10B981]/30 bg-[#10B981]/5'
                : 'border-[#27272A] bg-[#111114] hover:border-[#14B8A6]/40'
            }`}
          >
            <input
              type="checkbox"
              checked={Boolean(del.completed)}
              onChange={() => onToggle(del.id)}
              aria-label={`Mark ${del.title} complete`}
              className="mt-1 h-4 w-4 rounded border-[#27272A] bg-[#09090B] accent-[#10B981] cursor-pointer"
            />
            <div className="flex-1 space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  value={del.title}
                  onChange={(e) => onUpdate(del.id, { title: e.target.value })}
                  aria-label="Deliverable title"
                  className={`flex-1 rounded border border-transparent bg-transparent px-1 py-0.5 text-sm font-semibold focus:border-[#14B8A6] focus:bg-[#09090B] ${
                    del.completed ? 'line-through text-[#71717A]' : 'text-[#FAFAFA]'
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
                className="w-full rounded border border-transparent bg-transparent px-1 py-0.5 text-xs text-[#A1A1AA] focus:border-[#14B8A6] focus:bg-[#09090B]"
              />
            </div>
            <button
              type="button"
              onClick={() => onDelete(del.id)}
              aria-label={`Remove deliverable ${del.title}`}
              className="rounded p-1 text-[#71717A] hover:bg-rose-500/20 hover:text-rose-300 transition"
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
          className="min-w-[180px] flex-1 rounded-xl border border-[#27272A] bg-[#09090B] px-3 py-2 text-xs text-[#FAFAFA] placeholder:text-[#71717A]"
        />
        <input
          type="text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Description..."
          aria-label="New deliverable description"
          className="min-w-[200px] flex-1 rounded-xl border border-[#27272A] bg-[#09090B] px-3 py-2 text-xs text-[#FAFAFA] placeholder:text-[#71717A]"
        />
        <button
          type="submit"
          className="inline-flex items-center gap-1 rounded-xl border border-[#14B8A6]/40 bg-[#10B981]/20 px-3.5 py-2 text-xs font-semibold text-[#5EEAD4] hover:bg-[#10B981]/30 transition"
        >
          <Plus className="h-3.5 w-3.5" /> Add Deliverable
        </button>
      </form>
    </motion.section>
  );
}
