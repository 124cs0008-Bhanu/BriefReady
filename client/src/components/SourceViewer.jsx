import { FileSearch, X } from 'lucide-react';

/**
 * Renders the original client request with non-overlapping highlighted spans
 * for verified evidence quotes and active selection.
 */
export function SourceViewer({ originalRequest, requirements, activeReqId, onSelectReq }) {
  if (!originalRequest) return null;

  const spans = requirements
    .filter((r) => r.sourceSpan && typeof r.sourceSpan.start === 'number')
    .map((r) => ({
      id: r.id,
      start: r.sourceSpan.start,
      end: r.sourceSpan.end,
      status: r.status,
    }))
    .sort((a, b) => a.start - b.start);

  const segments = [];
  let cursor = 0;

  for (const span of spans) {
    if (span.start < cursor) continue;
    if (span.start > cursor) {
      segments.push({ text: originalRequest.slice(cursor, span.start), span: null });
    }
    segments.push({ text: originalRequest.slice(span.start, span.end), span });
    cursor = span.end;
  }
  if (cursor < originalRequest.length) {
    segments.push({ text: originalRequest.slice(cursor), span: null });
  }

  return (
    <section
      aria-label="Original Client Request Evidence"
      className="animate-fade-up rounded-2xl border border-[#E5E1C3] bg-[#FFFDF5] p-5 shadow-sm"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#EEF2D6] text-[#2F3310]">
            <FileSearch className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-display text-base font-bold text-[#1C1C22]">
              Original Request &amp; Evidence Traceability
            </h2>
            <p className="text-[11px] text-[#52525E]">
              Click any highlighted span to inspect its extracted requirement below
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-[11px] font-medium text-[#52525E]">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-[#EEF2D6] border border-[#BDB96A]" />
            Confirmed quote
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-[#F2F1FF] border border-[#C1BFFF]" />
            Unclear quote
          </span>
          {activeReqId && (
            <button
              type="button"
              onClick={() => onSelectReq?.(null)}
              className="inline-flex items-center gap-1 rounded-full border border-[#E5E1C3] bg-white px-2 py-0.5 text-[11px] font-semibold text-[#1C1C22] hover:border-[#CF6DFC]"
            >
              <X className="h-3 w-3" /> Clear focus
            </button>
          )}
        </div>
      </div>

      <p className="whitespace-pre-wrap rounded-xl border border-[#E5E1C3] bg-white p-4 text-sm leading-7 text-[#1C1C22]">
        {segments.map((seg, idx) => {
          if (!seg.span) return <span key={idx}>{seg.text}</span>;

          const isActive = seg.span.id === activeReqId;
          const colorClass =
            seg.span.status === 'Confirmed'
              ? 'bg-[#EEF2D6]/90 border-b-2 border-[#BDB96A]'
              : 'bg-[#F2F1FF]/90 border-b-2 border-[#C1BFFF]';

          return (
            <button
              key={idx}
              type="button"
              onClick={() => onSelectReq?.(seg.span.id)}
              className={`inline rounded px-1 py-0.5 text-left transition ${colorClass} ${
                isActive ? 'ring-2 ring-[#CF6DFC] bg-[#FDF5FF]' : 'hover:opacity-80'
              }`}
              title={`Inspect ${seg.span.status} requirement`}
            >
              {seg.text}
            </button>
          );
        })}
      </p>
    </section>
  );
}
