import { motion } from 'framer-motion';
import { FileSearch, X, ShieldCheck } from 'lucide-react';

/**
 * Dark inset Evidence Viewer highlighting verified client wording
 * with cyan/emerald/amber markers and interactive selection.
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
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      aria-label="Original Client Request Evidence"
      className="rounded-2xl border border-[#293650] bg-[#151D33]/90 p-5 shadow-lg shadow-black/20 backdrop-blur-sm"
    >
      <div className="mb-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#22D3EE]/30 bg-[#22D3EE]/10 text-[#22D3EE]">
            <FileSearch className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-display text-base font-bold text-[#F8FAFC]">
              Original Request &amp; Evidence Traceability
            </h2>
            <p className="text-xs text-[#A1AFC4]">
              Verified character offsets computed server-side — click any highlight to inspect
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-[11px] font-medium text-[#A1AFC4]">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm border border-[#34D399]/60 bg-[#34D399]/20" />
            Confirmed
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm border border-[#FBBF24]/60 bg-[#FBBF24]/20" />
            Unclear
          </span>
          <span className="inline-flex items-center gap-1 text-[#22D3EE]">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            Verbatim Match
          </span>
          {activeReqId && (
            <button
              type="button"
              onClick={() => onSelectReq?.(null)}
              className="inline-flex items-center gap-1 rounded-full border border-[#293650] bg-[#1B2740] px-2.5 py-0.5 text-[11px] font-semibold text-[#F8FAFC] hover:border-[#22D3EE] transition"
            >
              <X className="h-3 w-3" /> Clear focus
            </button>
          )}
        </div>
      </div>

      <div className="rounded-xl border border-[#293650] bg-[#0B1020] p-4 shadow-inner">
        <p className="whitespace-pre-wrap text-sm leading-7 text-[#F8FAFC]">
          {segments.map((seg, idx) => {
            if (!seg.span) return <span key={idx}>{seg.text}</span>;

            const isActive = seg.span.id === activeReqId;
            const colorClass =
              seg.span.status === 'Confirmed'
                ? 'bg-[#34D399]/15 border-b-2 border-[#34D399] text-[#ECFDF5]'
                : 'bg-[#FBBF24]/15 border-b-2 border-[#FBBF24] text-[#FFFBEB]';

            return (
              <button
                key={idx}
                type="button"
                onClick={() => onSelectReq?.(seg.span.id)}
                className={`inline rounded px-1 py-0.5 text-left transition ${colorClass} ${
                  isActive
                    ? 'ring-2 ring-[#22D3EE] bg-[#22D3EE]/20 text-white'
                    : 'hover:brightness-125'
                }`}
                title={`Inspect ${seg.span.status} requirement`}
              >
                {seg.text}
              </button>
            );
          })}
        </p>
      </div>
    </motion.section>
  );
}
