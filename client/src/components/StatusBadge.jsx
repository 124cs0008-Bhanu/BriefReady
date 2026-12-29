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
    classes: 'bg-[#34D399]/10 text-[#34D399] border-[#34D399]/30',
    label: 'Confirmed',
  },
  Unclear: {
    icon: AlertTriangle,
    classes: 'bg-[#FBBF24]/10 text-[#FBBF24] border-[#FBBF24]/30',
    label: 'Unclear',
  },
  Missing: {
    icon: HelpCircle,
    classes: 'bg-[#C084FC]/10 text-[#C084FC] border-[#C084FC]/30',
    label: 'Missing',
  },
  'Needs review': {
    icon: ShieldAlert,
    classes: 'bg-amber-500/10 text-amber-300 border-amber-400/30',
    label: 'Needs review',
  },
  verified: {
    icon: ShieldCheck,
    classes: 'bg-[#22D3EE]/10 text-[#22D3EE] border-[#22D3EE]/30',
    label: 'Evidence verified',
  },
  unverified: {
    icon: ShieldAlert,
    classes: 'bg-amber-500/10 text-amber-300 border-amber-400/30',
    label: 'Quote unverified',
  },
  extracted_from_client: {
    icon: ShieldCheck,
    classes: 'bg-[#1B2740] text-[#A1AFC4] border-[#293650]',
    label: 'Extracted from client',
  },
  suggested_by_ai: {
    icon: Sparkles,
    classes: 'bg-[#7C3AED]/15 text-[#C084FC] border-[#7C3AED]/40',
    label: 'Suggested by AI',
  },
  added_by_user: {
    icon: UserPlus,
    classes: 'bg-[#2563EB]/15 text-[#60A5FA] border-[#3B82F6]/35',
    label: 'Added by user',
  },
  exclusion: {
    icon: Ban,
    classes: 'bg-rose-500/10 text-rose-300 border-rose-400/30',
    label: 'Exclusion',
  },
  HIGH: {
    icon: ArrowUpCircle,
    classes: 'bg-rose-500/15 text-rose-300 border-rose-400/35',
    label: 'HIGH',
  },
  MEDIUM: {
    icon: MinusCircle,
    classes: 'bg-[#FBBF24]/10 text-[#FBBF24] border-[#FBBF24]/30',
    label: 'MEDIUM',
  },
  LOW: {
    icon: ArrowDownCircle,
    classes: 'bg-[#1B2740] text-[#A1AFC4] border-[#293650]',
    label: 'LOW',
  },
};

export function StatusBadge({ type, className = '' }) {
  const item = CONFIG[type] || {
    icon: HelpCircle,
    classes: 'bg-[#1B2740] text-[#A1AFC4] border-[#293650]',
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
