import {
  CheckCircle2,
  AlertTriangle,
  HelpCircle,
  ShieldCheck,
  ShieldAlert,
  Sparkles,
  UserPlus,
  Ban,
  ArrowUpCircle,
  MinusCircle,
  ArrowDownCircle,
} from 'lucide-react';

const CONFIG = {
  Confirmed: {
    icon: CheckCircle2,
    classes: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    label: 'Confirmed',
  },
  Unclear: {
    icon: AlertTriangle,
    classes: 'bg-amber-50 text-amber-800 border-amber-200',
    label: 'Unclear',
  },
  Missing: {
    icon: HelpCircle,
    classes: 'bg-rose-50 text-rose-700 border-rose-200',
    label: 'Missing',
  },
  'Needs review': {
    icon: ShieldAlert,
    classes: 'bg-amber-50 text-amber-800 border-amber-300',
    label: 'Needs review',
  },
  verified: {
    icon: ShieldCheck,
    classes: 'bg-teal-50 text-teal-700 border-teal-200',
    label: 'Evidence verified',
  },
  unverified: {
    icon: ShieldAlert,
    classes: 'bg-amber-50 text-amber-800 border-amber-300',
    label: 'Quote unverified',
  },
  extracted_from_client: {
    icon: ShieldCheck,
    classes: 'bg-slate-100 text-slate-700 border-slate-200',
    label: 'Extracted from client',
  },
  suggested_by_ai: {
    icon: Sparkles,
    classes: 'bg-amber-50 text-amber-800 border-amber-200',
    label: 'Suggested by AI',
  },
  added_by_user: {
    icon: UserPlus,
    classes: 'bg-sky-50 text-sky-700 border-sky-200',
    label: 'Added by user',
  },
  exclusion: {
    icon: Ban,
    classes: 'bg-rose-50 text-rose-700 border-rose-200',
    label: 'Exclusion',
  },
  HIGH: {
    icon: ArrowUpCircle,
    classes: 'bg-rose-50 text-rose-700 border-rose-200',
    label: 'HIGH',
  },
  MEDIUM: {
    icon: MinusCircle,
    classes: 'bg-amber-50 text-amber-800 border-amber-200',
    label: 'MEDIUM',
  },
  LOW: {
    icon: ArrowDownCircle,
    classes: 'bg-slate-100 text-slate-700 border-slate-200',
    label: 'LOW',
  },
};

export function StatusBadge({ type, className = '' }) {
  const item = CONFIG[type] || {
    icon: HelpCircle,
    classes: 'bg-slate-100 text-slate-700 border-slate-200',
    label: type,
  };
  const Icon = item.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-tight ${item.classes} ${className}`}
    >
      <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
      <span>{item.label}</span>
    </span>
  );
}
