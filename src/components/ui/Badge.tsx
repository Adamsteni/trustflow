import { cn } from "@/lib/utils";

type BadgeVariant = "completed" | "pending" | "processing" | "failed" | "active" | "disputed" | "cancelled" | "neutral";

const variantStyles: Record<BadgeVariant, string> = {
  completed: "bg-emerald-500/12 text-emerald-400 border-emerald-500/20",
  pending: "bg-amber-500/12 text-amber-300 border-amber-500/20",
  processing: "bg-sky-500/12 text-sky-300 border-sky-500/20",
  failed: "bg-red-500/12 text-red-400 border-red-500/20",
  active: "bg-accent-soft text-accent border-accent/20",
  disputed: "bg-red-500/12 text-red-400 border-red-500/20",
  cancelled: "bg-white/5 text-zinc-300 border-white/10",
  neutral: "bg-white/5 text-muted border-border",
};

type BadgeProps = {
  variant: BadgeVariant;
  label: string;
  className?: string;
};

export function Badge({ variant, label, className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium capitalize",
        variantStyles[variant],
        className,
      )}
    >
      {label}
    </span>
  );
}
