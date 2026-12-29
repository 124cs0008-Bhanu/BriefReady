import { FileSearch } from 'lucide-react';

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

  // Build non-overlapping segments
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
      className="rounded-2xl border border-[#E5E1C3] bg-[#FFFDF5] p-5 shadow-xs"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <FileSearch className="h-4 w-4 text-[#52525E]" aria-hidden="true" />
          <h2 className="font-display text-base font-bold text-[#1C1C22]">
            Original Request &amp; Evidence Traceability
          </h2>
        </div>
        <span className="text-xs font-medium text-[#52525E]">
          Click any highlighted phrase to inspect its extracted requirement
        </span>
      </div>

      <p className="whitespace-pre-wrap rounded-xl border border-[#E5E1C3] bg-white p-4 text-sm leading-relaxed text-[#1C1C22]">
        {segments.map((seg, idx) => {
          if (!seg.span) return <span key={idx}>{seg.text}</span>;

          const isActive = seg.span.id === activeReqId;
          const colorClass =
            seg.span.status === 'Confirmed'
              ? 'bg-[#EEF2D6] border-b-2 border-[#BDB96A]'
              : 'bg-[#F2F1FF] border-b-2 border-[#C1BFFF]';

          return (
            <button
              key={idx}
              type="button"
              onClick={() => onSelectReq?.(seg.span.id)}
              className={`inline rounded px-1 py-0.5 text-left transition ${colorClass} ${
                isActive ? 'ring-2 ring-[#CF6DFC]' : 'hover:opacity-85'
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
