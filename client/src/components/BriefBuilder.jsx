import { useState } from 'react';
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
    <section
      aria-label="Project Brief Builder"
      className="rounded-2xl border border-[#E5E1C3] bg-white p-5 shadow-xs"
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E1C3] pb-4">
        <div className="flex items-center gap-2">
          <FileText className="h-5 w-5 text-[#1C1C22]" aria-hidden="true" />
          <div>
            <h2 className="font-display text-lg font-bold text-[#1C1C22]">
              Editable Project Brief (9 Sections)
            </h2>
            <p className="text-xs text-[#52525E]">
              Assembled deterministically from verified records. Unresolved fields remain marked “To be confirmed”.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={triggerCopy}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#CF6DFC] px-3.5 py-2 text-xs font-bold text-[#1C1C22] shadow-xs hover:brightness-95 transition"
        >
          {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? 'Copied Markdown!' : 'Copy Brief as Markdown'}
        </button>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {SECTION_META.map(({ key, title, isText }) => (
          <div
            key={key}
            className={`rounded-xl border border-[#E5E1C3] bg-[#FFFDF5] p-4 ${
              isText ? 'md:col-span-2' : ''
            }`}
          >
            <h3 className="mb-2.5 font-display text-sm font-bold text-[#1C1C22]">{title}</h3>

            {isText ? (
              <textarea
                rows={2}
                value={brief[key]}
                onChange={(e) => onUpdateBrief({ ...brief, [key]: e.target.value })}
                aria-label={title}
                className="w-full rounded-lg border border-[#E5E1C3] bg-white p-2.5 text-sm text-[#1C1C22]"
              />
            ) : (
              <div className="space-y-2">
                {brief[key].map((item, idx) => (
                  <div key={idx} className="flex items-start gap-2">
                    <input
                      type="text"
                      value={item}
                      onChange={(e) => handleListItemChange(key, idx, e.target.value)}
                      aria-label={`${title} item ${idx + 1}`}
                      className={`flex-1 rounded-lg border px-2.5 py-1.5 text-xs ${
                        item === 'To be confirmed' || item.includes('To be confirmed')
                          ? 'border-[#C1BFFF] bg-[#FAF9FF] font-medium text-[#2D286B]'
                          : 'border-[#E5E1C3] bg-white text-[#1C1C22]'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveItem(key, idx)}
                      aria-label={`Remove item ${idx + 1} from ${title}`}
                      className="rounded-lg p-1.5 text-[#52525E] hover:bg-rose-100 hover:text-rose-700"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}

                <div className="flex gap-2 pt-1">
                  <input
                    type="text"
                    value={newItems[key] || ''}
                    onChange={(e) =>
                      setNewItems((prev) => ({ ...prev, [key]: e.target.value }))
                    }
                    placeholder="Add item..."
                    aria-label={`Add item to ${title}`}
                    className="flex-1 rounded-lg border border-dashed border-[#BDB96A] bg-white px-2.5 py-1 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => handleAddItem(key)}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#E5E1C3] bg-white px-2.5 py-1 text-xs font-semibold text-[#1C1C22] hover:bg-stone-100"
                  >
                    <Plus className="h-3 w-3" /> Add
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
