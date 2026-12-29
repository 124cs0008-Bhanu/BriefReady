import { useState } from 'react';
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
    <section
      aria-label="Deliverables Checklist"
      className="animate-fade-up rounded-2xl border border-[#E5E1C3] bg-white p-5 shadow-sm"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#EEF2D6] text-[#2F3310]">
            <ListChecks className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-display text-lg font-bold text-[#1C1C22]">
              Deliverables Checklist ({deliverables.length})
            </h2>
            <p className="text-xs text-[#52525E]">
              {completedCount} of {deliverables.length} marked complete ({pct}%)
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={triggerCopy}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#E5E1C3] bg-[#FFFDF5] px-3 py-1.5 text-xs font-semibold text-[#1C1C22] hover:border-[#BDB96A] transition"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-emerald-700" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? 'Copied!' : 'Copy Checklist'}
        </button>
      </div>

      {/* Progress Bar */}
      <div className="mb-4 h-1.5 w-full overflow-hidden rounded-full bg-[#FDFBD4] border border-[#E5E1C3]">
        <div
          className="h-full rounded-full bg-[#BDB96A] transition-all duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>

      <ul className="space-y-2.5">
        {deliverables.map((del) => (
          <li
            key={del.id}
            className={`flex items-start gap-3 rounded-xl border p-3 transition ${
              del.completed
                ? 'border-[#BDB96A]/60 bg-[#F9FAEF]'
                : 'border-[#E5E1C3] bg-[#FFFDF5] hover:border-[#BDB96A]'
            }`}
          >
            <input
              type="checkbox"
              checked={Boolean(del.completed)}
              onChange={() => onToggle(del.id)}
              aria-label={`Mark ${del.title} complete`}
              className="mt-1 h-4 w-4 rounded border-[#BDB96A] accent-[#1C1C22] cursor-pointer"
            />
            <div className="flex-1 space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  value={del.title}
                  onChange={(e) => onUpdate(del.id, { title: e.target.value })}
                  aria-label="Deliverable title"
                  className={`flex-1 rounded border border-transparent bg-transparent px-1 py-0.5 text-sm font-semibold focus:border-[#BDB96A] focus:bg-white ${
                    del.completed ? 'line-through text-[#52525E]' : 'text-[#1C1C22]'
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
                className="w-full rounded border border-transparent bg-transparent px-1 py-0.5 text-xs text-[#52525E] focus:border-[#BDB96A] focus:bg-white"
              />
            </div>
            <button
              type="button"
              onClick={() => onDelete(del.id)}
              aria-label={`Remove deliverable ${del.title}`}
              className="rounded p-1 text-[#52525E] hover:bg-rose-100 hover:text-rose-700 transition"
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
          className="min-w-[180px] flex-1 rounded-xl border border-[#E5E1C3] bg-[#FFFDF5] px-3 py-2 text-xs focus:bg-white"
        />
        <input
          type="text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Description..."
          aria-label="New deliverable description"
          className="min-w-[200px] flex-1 rounded-xl border border-[#E5E1C3] bg-[#FFFDF5] px-3 py-2 text-xs focus:bg-white"
        />
        <button
          type="submit"
          className="inline-flex items-center gap-1 rounded-xl bg-[#1C1C22] px-3.5 py-2 text-xs font-semibold text-white hover:opacity-90 transition"
        >
          <Plus className="h-3.5 w-3.5" /> Add Deliverable
        </button>
      </form>
    </section>
  );
}
