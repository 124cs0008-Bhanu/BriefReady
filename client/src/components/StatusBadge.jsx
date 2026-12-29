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
    classes: 'bg-[#EEF2D6] text-[#2F3310] border-[#BDB96A]',
    label: 'Confirmed',
  },
  Unclear: {
    icon: AlertTriangle,
    classes: 'bg-[#F2F1FF] text-[#2D286B] border-[#C1BFFF]',
    label: 'Unclear',
  },
  Missing: {
    icon: HelpCircle,
    classes: 'bg-[#FCEBFF] text-[#5B137A] border-[#CF6DFC]',
    label: 'Missing',
  },
  'Needs review': {
    icon: ShieldAlert,
    classes: 'bg-amber-50 text-amber-900 border-amber-300',
    label: 'Needs review',
  },
  verified: {
    icon: ShieldCheck,
    classes: 'bg-emerald-50 text-emerald-900 border-emerald-300',
    label: 'Evidence verified',
  },
  unverified: {
    icon: ShieldAlert,
    classes: 'bg-amber-50 text-amber-900 border-amber-300',
    label: 'Quote unverified',
  },
  extracted_from_client: {
    icon: ShieldCheck,
    classes: 'bg-stone-100 text-stone-800 border-stone-300',
    label: 'Extracted from client',
  },
  suggested_by_ai: {
    icon: Sparkles,
    classes: 'bg-[#F2F1FF] text-[#352F7A] border-[#C1BFFF]',
    label: 'Suggested by AI',
  },
  added_by_user: {
    icon: UserPlus,
    classes: 'bg-[#EEF2D6] text-[#2F3310] border-[#BDB96A]',
    label: 'Added by user',
  },
  exclusion: {
    icon: Ban,
    classes: 'bg-rose-50 text-rose-900 border-rose-300',
    label: 'Exclusion',
  },
  HIGH: {
    icon: ArrowUpCircle,
    classes: 'bg-[#FCEBFF] text-[#5B137A] border-[#CF6DFC]',
    label: 'HIGH',
  },
  MEDIUM: {
    icon: MinusCircle,
    classes: 'bg-[#F2F1FF] text-[#2D286B] border-[#C1BFFF]',
    label: 'MEDIUM',
  },
  LOW: {
    icon: ArrowDownCircle,
    classes: 'bg-stone-100 text-stone-700 border-stone-300',
    label: 'LOW',
  },
};

export function StatusBadge({ type, className = '' }) {
  const item = CONFIG[type] || {
    icon: HelpCircle,
    classes: 'bg-stone-100 text-stone-800 border-stone-300',
    label: type,
  };
  const Icon = item.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium tracking-tight ${item.classes} ${className}`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{item.label}</span>
    </span>
  );
}
