import { useState } from 'react';
import { motion } from 'framer-motion';
import { FileText, Plus, Trash2, Copy, Check } from 'lucide-react';

const SECTION_META = [
  { key: 'overview', title: '1. Project Overview', isText: true },
  { key: 'confirmedScope', title: '2. Confirmed Scope', isText: false },
  { key: 'deliverables', title: '3. Deliverables', isText: false },
  { key: 'features', title: '4. Features and Functionality', isText: false },
  { key: 'constraints', title: '5. Constraints & Exclusions', isText: false },
  { key: 'responsibilities', title: '6. Responsibilities', isText: false },
  { key: 'unresolvedDecisions', title: '7. Unresolved Decisions', isText: false },
  { key: 'acceptanceCriteria', title: '8. Acceptance Criteria', isText: false },
  { key: 'definitionOfDone', title: '9. Definition of Done', isText: false },
];

export function BriefBuilder({ brief, onUpdateBrief, onCopyMarkdown }) {
  const [newItems, setNewItems] = useState({});
  const [copied, setCopied] = useState(false);

  if (!brief) return null;

  function handleListItemChange(sectionKey, idx, value) {
    const updated = [...brief[sectionKey]];
    updated[idx] = value;
    onUpdateBrief({ ...brief, [sectionKey]: updated });
  }

  function handleRemoveItem(sectionKey, idx) {
    const updated = brief[sectionKey].filter((_, i) => i !== idx);
    onUpdateBrief({
      ...brief,
      [sectionKey]: updated.length > 0 ? updated : ['To be confirmed'],
    });
  }

  function handleAddItem(sectionKey) {
    const val = (newItems[sectionKey] || '').trim();
    if (!val) return;
    const current = brief[sectionKey].filter((item) => item !== 'To be confirmed');
    onUpdateBrief({
      ...brief,
      [sectionKey]: [...current, val],
    });
    setNewItems((prev) => ({ ...prev, [sectionKey]: '' }));
  }

  async function triggerCopy() {
    await onCopyMarkdown();
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      aria-label="Project Brief Builder"
      className="rounded-2xl border border-[#27272A] bg-[#141418] p-5 shadow-lg shadow-black/20"
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[#27272A] pb-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#10B981]/25 to-[#0D9488]/25 border border-[#14B8A6]/30 text-[#2DD4BF]">
            <FileText className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-display text-lg font-bold text-[#FAFAFA]">
              Editable Project Brief (9 Sections)
            </h2>
            <p className="text-xs text-[#A1A1AA]">
              Assembled deterministically from verified records. Unresolved fields remain marked “To be confirmed”.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={triggerCopy}
          className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#10B981] to-[#0D9488] px-4 py-2 text-xs font-bold text-white shadow-md shadow-[#10B981]/20 hover:brightness-110 transition"
        >
          {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? 'Copied Markdown!' : 'Copy Brief as Markdown'}
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {SECTION_META.map(({ key, title, isText }) => (
          <div
            key={key}
            className={`rounded-xl border border-[#27272A] bg-[#111114] p-4 ${
              isText ? 'md:col-span-2' : ''
            }`}
          >
            <h3 className="mb-2.5 font-display text-sm font-bold text-[#FAFAFA]">{title}</h3>

            {isText ? (
              <textarea
                rows={2}
                value={brief[key]}
                onChange={(e) => onUpdateBrief({ ...brief, [key]: e.target.value })}
                aria-label={title}
                className="w-full rounded-lg border border-[#27272A] bg-[#09090B] p-3 text-sm leading-relaxed text-[#FAFAFA] focus:border-[#2DD4BF]"
              />
            ) : (
              <div className="space-y-2">
                {brief[key].map((item, idx) => {
                  const isTbc = item === 'To be confirmed' || item.includes('To be confirmed');
                  return (
                    <div key={idx} className="flex items-start gap-2">
                      <input
                        type="text"
                        value={item}
                        onChange={(e) => handleListItemChange(key, idx, e.target.value)}
                        aria-label={`${title} item ${idx + 1}`}
                        className={`flex-1 rounded-lg border px-2.5 py-1.5 text-xs transition ${
                          isTbc
                            ? 'border-[#FB7185]/40 bg-[#FB7185]/10 font-medium text-[#FFE4E6]'
                            : 'border-[#27272A] bg-[#09090B] text-[#FAFAFA] focus:border-[#14B8A6]'
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveItem(key, idx)}
                        aria-label={`Remove item ${idx + 1} from ${title}`}
                        className="rounded-lg p-1.5 text-[#71717A] hover:bg-rose-500/20 hover:text-rose-300 transition"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  );
                })}

                <div className="flex gap-2 pt-1">
                  <input
                    type="text"
                    value={newItems[key] || ''}
                    onChange={(e) =>
                      setNewItems((prev) => ({ ...prev, [key]: e.target.value }))
                    }
                    placeholder="Add item..."
                    aria-label={`Add item to ${title}`}
                    className="flex-1 rounded-lg border border-dashed border-[#27272A] bg-[#09090B]/60 px-2.5 py-1.5 text-xs text-[#FAFAFA] placeholder:text-[#71717A]"
                  />
                  <button
                    type="button"
                    onClick={() => handleAddItem(key)}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#27272A] bg-[#1C1C22] px-2.5 py-1 text-xs font-semibold text-[#FAFAFA] hover:border-[#14B8A6] transition"
                  >
                    <Plus className="h-3 w-3" /> Add
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </motion.section>
  );
}
