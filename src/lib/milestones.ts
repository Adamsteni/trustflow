import type { Deal, DealMilestone, DealStatus, MilestoneKey, MilestoneStatus } from "@/types";

export const MILESTONE_ORDER: MilestoneKey[] = [
  "deal_created",
  "payment_awaited",
  "payment_confirmed",
  "delivery_in_progress",
  "buyer_confirmation",
  "funds_released",
  "deal_completed",
];

type MilestoneTemplate = {
  key: MilestoneKey;
  title: string;
  description: string;
  responsible: DealMilestone["responsible"];
  actionLabel?: string;
};

export const MILESTONE_TEMPLATES: MilestoneTemplate[] = [
  {
    key: "deal_created",
    title: "Deal Created",
    description: "Deal terms were created and saved in TrustFlow.",
    responsible: "System",
  },
  {
    key: "payment_awaited",
    title: "Payment Awaited",
    description: "Waiting for the buyer's payment to be confirmed into escrow.",
    responsible: "Buyer",
    actionLabel: "Confirm payment received",
  },
  {
    key: "payment_confirmed",
    title: "Payment Confirmed",
    description: "Escrow payment has been confirmed and the deal can proceed.",
    responsible: "Platform",
  },
  {
    key: "delivery_in_progress",
    title: "Work or Delivery in Progress",
    description: "The seller is working on or delivering the agreed goods/services.",
    responsible: "Seller",
    actionLabel: "Mark delivery as completed",
  },
  {
    key: "buyer_confirmation",
    title: "Buyer Confirmation",
    description: "Buyer reviews the delivery and confirms receipt/satisfaction.",
    responsible: "Buyer",
    actionLabel: "Confirm receipt (buyer)",
  },
  {
    key: "funds_released",
    title: "Funds Released",
    description: "Escrow funds are released to the seller after confirmation.",
    responsible: "Platform",
    actionLabel: "Simulate fund release",
  },
  {
    key: "deal_completed",
    title: "Deal Completed",
    description: "The deal is fully completed and recorded.",
    responsible: "System",
  },
];

function templateFor(key: MilestoneKey) {
  const t = MILESTONE_TEMPLATES.find((m) => m.key === key);
  if (!t) throw new Error(`Unknown milestone: ${key}`);
  return t;
}

function makeMilestone(
  key: MilestoneKey,
  status: MilestoneStatus,
  occurredAt?: string,
): DealMilestone {
  const t = templateFor(key);
  return {
    key: t.key,
    title: t.title,
    description: t.description,
    responsible: t.responsible,
    actionLabel: t.actionLabel,
    status,
    occurredAt,
  };
}

export function createInitialMilestones(createdAt: string): DealMilestone[] {
  // Deal created is complete; payment is awaited next.
  return [
    makeMilestone("deal_created", "completed", createdAt),
    makeMilestone("payment_awaited", "in_progress"),
    makeMilestone("payment_confirmed", "pending"),
    makeMilestone("delivery_in_progress", "pending"),
    makeMilestone("buyer_confirmation", "pending"),
    makeMilestone("funds_released", "pending"),
    makeMilestone("deal_completed", "pending"),
  ];
}

export function createCompletedMilestones(createdAt: string, completedAt: string): DealMilestone[] {
  return MILESTONE_ORDER.map((key) =>
    makeMilestone(key, "completed", key === "deal_created" ? createdAt : completedAt),
  );
}

export function createActiveMilestones(createdAt: string, confirmedAt: string): DealMilestone[] {
  // Payment confirmed, work in progress.
  return [
    makeMilestone("deal_created", "completed", createdAt),
    makeMilestone("payment_awaited", "completed", confirmedAt),
    makeMilestone("payment_confirmed", "completed", confirmedAt),
    makeMilestone("delivery_in_progress", "in_progress"),
    makeMilestone("buyer_confirmation", "pending"),
    makeMilestone("funds_released", "pending"),
    makeMilestone("deal_completed", "pending"),
  ];
}

export function getCurrentMilestone(milestones: DealMilestone[]): DealMilestone | undefined {
  return milestones.find((m) => m.status === "in_progress") ?? [...milestones].reverse().find((m) => m.status === "completed");
}

export function getCurrentMilestoneLabel(milestones: DealMilestone[] | undefined): string {
  if (!milestones || milestones.length === 0) return "No milestones";
  const current = getCurrentMilestone(milestones);
  return current ? current.title : "No milestones";
}

export function statusFromMilestones(milestones: DealMilestone[], fallback: DealStatus): DealStatus {
  if (milestones.some((m) => m.key === "deal_completed" && m.status === "completed")) return "completed";
  const inProgress = milestones.find((m) => m.status === "in_progress");
  switch (inProgress?.key) {
    case "payment_awaited":
      return "awaiting_payment";
    case "delivery_in_progress":
      return "in_progress";
    case "buyer_confirmation":
      return "awaiting_confirmation";
    case "funds_released":
      return "ready_for_release";
    default:
      return fallback;
  }
}

export function dealStatusLabel(status: DealStatus): string {
  const labels: Record<DealStatus, string> = {
    pending: "Pending",
    awaiting_payment: "Awaiting Payment",
    active: "Active",
    in_progress: "In Progress",
    awaiting_confirmation: "Awaiting Confirmation",
    ready_for_release: "Ready for Release",
    completed: "Completed",
    disputed: "Disputed",
    cancelled: "Cancelled",
  };
  return labels[status];
}

/**
 * Advance the deal by completing the current in-progress milestone's action.
 * Enforces sequence and only allows the next valid action.
 */
export function advanceDealMilestone(deal: Deal, nowIso: string): Deal | null {
  const milestones = deal.milestones;
  const current = milestones.find((m) => m.status === "in_progress");
  if (!current) return null; // nothing to advance (completed/cancelled)


  const complete = (key: MilestoneKey, occurredAt: string) => (m: DealMilestone): DealMilestone =>
    m.key === key ? { ...m, status: "completed" as const, occurredAt: m.occurredAt ?? occurredAt } : m;
  const setInProgress = (key: MilestoneKey) => (m: DealMilestone): DealMilestone =>
    m.key === key ? { ...m, status: "in_progress" as const, occurredAt: undefined } : m;

  let updated: DealMilestone[] = milestones.map((m) => ({ ...m }));
  let activityLabel = "";

  switch (current.key) {
    case "payment_awaited": {
      // Confirm payment received: Payment Awaited completed, Payment Confirmed completed, Work/Delivery in progress.
      updated = updated.map(complete("payment_awaited", nowIso));
      updated = updated.map(complete("payment_confirmed", nowIso));
      updated = updated.map(setInProgress("delivery_in_progress"));
      activityLabel = "Payment confirmed; delivery/work in progress";
      break;
    }
    case "delivery_in_progress": {
      // Mark delivery completed: delivery completed, buyer confirmation in progress.
      updated = updated.map(complete("delivery_in_progress", nowIso));
      updated = updated.map(setInProgress("buyer_confirmation"));
      activityLabel = "Delivery marked as completed; awaiting buyer confirmation";
      break;
    }
    case "buyer_confirmation": {
      // Buyer confirms receipt: buyer confirmation completed, funds release becomes in progress (ready for release).
      updated = updated.map(complete("buyer_confirmation", nowIso));
      updated = updated.map(setInProgress("funds_released"));
      activityLabel = "Buyer confirmed receipt; ready for fund release";
      break;
    }
    case "funds_released": {
      // Simulate fund release: funds released completed, deal completed.
      updated = updated.map(complete("funds_released", nowIso));
      updated = updated.map(complete("deal_completed", nowIso));
      activityLabel = "Funds released and deal completed";
      break;
    }
    default:
      return null; // no user action for this stage
  }

  // guard: ensure no skipped pending before current
  const currentIndex = MILESTONE_ORDER.indexOf(current.key);
  for (let i = 0; i < currentIndex; i++) {
    const m = updated.find((x) => x.key === MILESTONE_ORDER[i]);
    if (!m || m.status !== "completed") return null;
  }

  const newStatus = statusFromMilestones(updated, deal.status);

  return {
    ...deal,
    milestones: updated,
    status: newStatus,
    activity: [{ label: activityLabel, occurredAt: nowIso }, ...deal.activity],
  };
}

export function canAdvanceDeal(deal: Deal): boolean {
  if (deal.status === "cancelled" || deal.status === "disputed") return false;
  const current = deal.milestones?.find((m) => m.status === "in_progress");
  if (!current) return false;
  return ["payment_awaited", "delivery_in_progress", "buyer_confirmation", "funds_released"].includes(current.key);
}
