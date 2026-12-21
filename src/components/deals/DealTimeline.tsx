"use client";

import {
  CheckCircle2,
  Circle,
  Clock3,
  FileText,
  HandCoins,
  PackageCheck,
  ShieldCheck,
  Truck,
  Wallet,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { canAdvanceDeal, dealStatusLabel } from "@/lib/milestones";
import type { Deal, DealMilestone } from "@/types";

const iconByKey: Record<DealMilestone["key"], typeof CheckCircle2> = {
  deal_created: FileText,
  payment_awaited: Wallet,
  payment_confirmed: ShieldCheck,
  delivery_in_progress: Truck,
  buyer_confirmation: PackageCheck,
  funds_released: HandCoins,
  deal_completed: CheckCircle2,
};

function formatWhen(value?: string) {
  if (!value) return null;
  return (
    new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
      timeZone: "UTC",
    }).format(new Date(value)) + " UTC"
  );
}

function statusLabel(status: DealMilestone["status"]) {
  if (status === "completed") return "Completed";
  if (status === "in_progress") return "In Progress";
  return "Pending";
}

function statusBadgeVariant(status: DealMilestone["status"]) {
  if (status === "completed") return "completed" as const;
  if (status === "in_progress") return "in_progress" as const;
  return "neutral" as const;
}

export function DealTimeline({
  deal,
  onAdvance,
}: {
  deal: Deal;
  onAdvance: (dealId: string) => void;
}) {
  const current = deal.milestones.find((m) => m.status === "in_progress");
  const actionable = canAdvanceDeal(deal);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 rounded-xl border border-border bg-surface-muted/40 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.08em] text-muted-foreground">Current stage</p>
          <p className="mt-1 text-base font-semibold text-foreground">{current?.title ?? "Deal completed"}</p>
          <p className="mt-1 text-sm text-muted">Deal status: <span className="text-foreground">{dealStatusLabel(deal.status)}</span></p>
        </div>
        {actionable && current?.actionLabel ? (
          <button
            type="button"
            onClick={() => onAdvance(deal.id)}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-on-accent hover:bg-accent-hover"
          >
            {current.actionLabel}
          </button>
        ) : deal.status === "completed" ? (
          <div className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-2.5 text-sm font-medium text-success">
            <CheckCircle2 size={16} /> All milestones completed
          </div>
        ) : deal.status === "cancelled" || deal.status === "disputed" ? (
          <div className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-4 py-2.5 text-sm font-medium text-muted">
            No actions available for {deal.status} deals
          </div>
        ) : null}
      </div>

      <ol className="relative space-y-0">
        {deal.milestones.map((milestone, index) => {
          const Icon = iconByKey[milestone.key] ?? Circle;
          const isLast = index === deal.milestones.length - 1;
          const when = formatWhen(milestone.occurredAt);
          const isCompleted = milestone.status === "completed";
          const isCurrent = milestone.status === "in_progress";

          return (
            <li key={milestone.key} className="relative flex gap-4 pb-6 last:pb-0">
              {/* connector */}
              {!isLast && (
                <span
                  aria-hidden="true"
                  className={`absolute left-[19px] top-10 h-[calc(100%-1rem)] w-px ${isCompleted ? "bg-accent/50" : "bg-border"}`}
                />
              )}

              {/* icon */}
              <div
                className={`relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border ${
                  isCompleted
                    ? "border-accent/30 bg-accent/15 text-accent"
                    : isCurrent
                      ? "border-sky-400/30 bg-sky-500/15 text-info ring-4 ring-sky-500/5"
                      : "border-border bg-surface-muted text-muted-foreground"
                }`}
              >
                {isCompleted ? <CheckCircle2 size={18} /> : isCurrent ? <Clock3 size={18} /> : <Icon size={18} />}
              </div>

              {/* content */}
              <div className={`min-w-0 flex-1 rounded-xl border p-4 ${
                isCurrent ? "border-sky-500/20 bg-sky-500/[0.04]" : isCompleted ? "border-border bg-surface-muted/30" : "border-border-subtle bg-transparent"
              }`}>
                <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className={`text-sm font-semibold ${isCompleted || isCurrent ? "text-foreground" : "text-muted"}`}>
                        {milestone.title}
                      </p>
                      <Badge variant={statusBadgeVariant(milestone.status)} label={statusLabel(milestone.status)} className="capitalize" />
                    </div>
                    <p className="mt-1.5 text-sm leading-6 text-muted">{milestone.description}</p>
                  </div>
                  <div className="shrink-0 text-left sm:text-right">
                    <p className="text-xs text-muted-foreground">Responsible</p>
                    <p className="mt-0.5 text-sm text-foreground">{milestone.responsible}</p>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                  <span>{when ? `Completed/updated: ${when}` : isCurrent ? "Awaiting action" : "Not started"}</span>
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
