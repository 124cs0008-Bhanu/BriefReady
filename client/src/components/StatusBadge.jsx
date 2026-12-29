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
    classes: 'bg-[#10B981]/10 text-[#10B981] border-[#10B981]/30',
    label: 'Confirmed',
  },
  Unclear: {
    icon: AlertTriangle,
    classes: 'bg-[#F59E0B]/10 text-[#F59E0B] border-[#F59E0B]/30',
    label: 'Unclear',
  },
  Missing: {
    icon: HelpCircle,
    classes: 'bg-[#FB7185]/10 text-[#FB7185] border-[#FB7185]/30',
    label: 'Missing',
  },
  'Needs review': {
    icon: ShieldAlert,
    classes: 'bg-amber-500/10 text-amber-300 border-amber-400/30',
    label: 'Needs review',
  },
  verified: {
    icon: ShieldCheck,
    classes: 'bg-[#14B8A6]/10 text-[#2DD4BF] border-[#14B8A6]/30',
    label: 'Evidence verified',
  },
  unverified: {
    icon: ShieldAlert,
    classes: 'bg-amber-500/10 text-amber-300 border-amber-400/30',
    label: 'Quote unverified',
  },
  extracted_from_client: {
    icon: ShieldCheck,
    classes: 'bg-[#1C1C22] text-[#A1A1AA] border-[#27272A]',
    label: 'Extracted from client',
  },
  suggested_by_ai: {
    icon: Sparkles,
    classes: 'bg-[#F59E0B]/12 text-[#FBBF24] border-[#F59E0B]/35',
    label: 'Suggested by AI',
  },
  added_by_user: {
    icon: UserPlus,
    classes: 'bg-[#38BDF8]/12 text-[#38BDF8] border-[#38BDF8]/35',
    label: 'Added by user',
  },
  exclusion: {
    icon: Ban,
    classes: 'bg-rose-500/10 text-rose-300 border-rose-400/30',
    label: 'Exclusion',
  },
  HIGH: {
    icon: ArrowUpCircle,
    classes: 'bg-[#FB7185]/15 text-[#FB7185] border-[#FB7185]/35',
    label: 'HIGH',
  },
  MEDIUM: {
    icon: MinusCircle,
    classes: 'bg-[#F59E0B]/10 text-[#F59E0B] border-[#F59E0B]/30',
    label: 'MEDIUM',
  },
  LOW: {
    icon: ArrowDownCircle,
    classes: 'bg-[#1C1C22] text-[#A1A1AA] border-[#27272A]',
    label: 'LOW',
  },
};

export function StatusBadge({ type, className = '' }) {
  const item = CONFIG[type] || {
    icon: HelpCircle,
    classes: 'bg-[#1C1C22] text-[#A1A1AA] border-[#27272A]',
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
