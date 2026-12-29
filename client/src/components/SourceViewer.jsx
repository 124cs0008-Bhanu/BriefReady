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
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-lg shadow-slate-200/70 backdrop-blur-sm"
    >
      <div className="mb-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#2DD4BF]/30 bg-[#2DD4BF]/10 text-teal-700">
            <FileSearch className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-display text-base font-bold text-slate-900">
              Original Request &amp; Evidence Traceability
            </h2>
            <p className="text-xs text-slate-600">
              Verified character offsets computed server-side — click any highlight to inspect
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-[11px] font-medium text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm border border-[#10B981]/60 bg-[#10B981]/20" />
            Confirmed
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm border border-[#F59E0B]/60 bg-[#F59E0B]/20" />
            Unclear
          </span>
          <span className="inline-flex items-center gap-1 text-teal-700">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            Verbatim Match
          </span>
          {activeReqId && (
            <button
              type="button"
              onClick={() => onSelectReq?.(null)}
              className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-900 hover:border-[#2DD4BF] transition"
            >
              <X className="h-3 w-3" /> Clear focus
            </button>
          )}
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-inner">
        <p className="whitespace-pre-wrap text-sm leading-7 text-slate-900">
          {segments.map((seg, idx) => {
            if (!seg.span) return <span key={idx}>{seg.text}</span>;

            const isActive = seg.span.id === activeReqId;
            const colorClass =
              seg.span.status === 'Confirmed'
                ? 'bg-[#10B981]/15 border-b-2 border-[#10B981] text-emerald-950'
                : 'bg-[#F59E0B]/15 border-b-2 border-[#F59E0B] text-amber-950';

            return (
              <button
                key={idx}
                type="button"
                onClick={() => onSelectReq?.(seg.span.id)}
                className={`inline rounded px-1 py-0.5 text-left transition ${colorClass} ${
                  isActive
                    ? 'ring-2 ring-[#2DD4BF] bg-[#2DD4BF]/20 text-white'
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
