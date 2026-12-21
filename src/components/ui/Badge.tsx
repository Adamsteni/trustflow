import { cn } from "@/lib/utils";

type BadgeVariant =
  | "completed"
  | "pending"
  | "processing"
  | "failed"
  | "active"
  | "in_progress"
  | "awaiting_payment"
  | "awaiting_confirmation"
  | "ready_for_release"
  | "disputed"
  | "cancelled"
  | "neutral";

const variantStyles: Record<BadgeVariant, string> = {
  completed: "bg-emerald-500/12 text-success border-emerald-500/20",
  pending: "bg-amber-500/12 text-warning border-amber-500/20",
  processing: "bg-sky-500/12 text-info border-sky-500/20",
  failed: "bg-red-500/12 text-danger border-red-500/20",
  active: "bg-accent-soft text-accent border-accent/20",
  in_progress: "bg-sky-500/12 text-info border-sky-500/20",
  awaiting_payment: "bg-amber-500/12 text-warning border-amber-500/20",
  awaiting_confirmation: "bg-violet-500/12 text-violet border-violet-500/20",
  ready_for_release: "bg-teal-500/12 text-accent border-teal-500/20",
  disputed: "bg-red-500/12 text-danger border-red-500/20",
  cancelled: "bg-border-subtle text-muted border-border",
  neutral: "bg-border-subtle text-muted border-border",
};

const defaultLabels: Partial<Record<BadgeVariant, string>> = {
  awaiting_payment: "Awaiting Payment",
  in_progress: "In Progress",
  awaiting_confirmation: "Awaiting Confirmation",
  ready_for_release: "Ready for Release",
};

type BadgeProps = {
  variant: BadgeVariant;
  label?: string;
  className?: string;
};

export function Badge({ variant, label, className }: BadgeProps) {
  const text = label ?? defaultLabels[variant] ?? variant.replace(/_/g, " ");
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium capitalize",
        variantStyles[variant],
        className,
      )}
    >
      {text}
    </span>
  );
}
