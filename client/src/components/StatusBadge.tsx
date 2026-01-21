import { cn } from "@/lib/utils";

interface StatusBadgeProps {
  status: string;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const normalized = status.toLowerCase();
  
  let styles = "bg-slate-100 text-slate-700 border-slate-200";
  
  switch (normalized) {
    case 'created':
      styles = "bg-[hsl(var(--status-created))] text-[hsl(var(--status-created-fg))] border-slate-200";
      break;
    case 'approved':
      styles = "bg-[hsl(var(--status-approved))] text-[hsl(var(--status-approved-fg))] border-emerald-300 shadow-sm shadow-emerald-500/20";
      break;
    case 'sent':
      styles = "bg-[hsl(var(--status-sent))] text-[hsl(var(--status-sent-fg))] border-amber-300";
      break;
    case 'signed':
      styles = "bg-[hsl(var(--status-signed))] text-[hsl(var(--status-signed-fg))] border-emerald-700 shadow-md shadow-emerald-900/10";
      break;
    case 'locked':
      styles = "bg-[hsl(var(--status-locked))] text-[hsl(var(--status-locked-fg))] border-slate-700";
      break;
    case 'revoked':
      styles = "bg-[hsl(var(--status-revoked))] text-[hsl(var(--status-revoked-fg))] border-red-200";
      break;
  }

  return (
    <span className={cn("status-badge uppercase tracking-wider text-[10px] font-bold", styles, className)}>
      {status}
    </span>
  );
}
