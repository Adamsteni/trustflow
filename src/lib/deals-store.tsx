"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { recentDeals as initialDeals } from "@/lib/mock-data";
import { advanceDealMilestone, createInitialMilestones, statusFromMilestones } from "@/lib/milestones";
import { useNotifications } from "@/lib/notifications-store";
import type { Deal } from "@/types";

export type CreateDealInput = {
  title: string;
  description: string;
  buyerName: string;
  buyerEmail: string;
  sellerName: string;
  sellerEmail: string;
  amount: number;
  currency: "NGN" | "USD";
  deliveryDate: string; // YYYY-MM-DD
  terms: string;
};

export type UpdateDealInput = CreateDealInput & {
  status: Deal["status"];
};

type DealsContextValue = {
  deals: Deal[];
  addDeal: (input: CreateDealInput) => Deal;
  updateDeal: (id: string, input: UpdateDealInput) => void;
  cancelDeal: (id: string) => void;
  advanceMilestone: (id: string) => void;
};

const DealsContext = createContext<DealsContextValue | null>(null);

const STORAGE_KEY = "trustflow-deals-v1";

function generateDealId() {
  const year = new Date().getFullYear();
  const rand = Math.random().toString(36).slice(2, 7).toUpperCase();
  return `DL-${year}-${rand}`;
}

function formatDueDate(isoDate: string) {
  const date = new Date(isoDate + "T00:00:00Z");
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

function nowIso() {
  return new Date().toISOString();
}

export function DealsProvider({ children }: { children: React.ReactNode }) {
  const [deals, setDeals] = useState<Deal[]>(initialDeals);
  const [hydrated, setHydrated] = useState(false);
  const { addNotification } = useNotifications();

  useEffect(() => {
    let next: Deal[] | null = null;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Deal[];
        if (Array.isArray(parsed) && parsed.length > 0) next = parsed;
      }
    } catch {
      // ignore bad local data
    }
    queueMicrotask(() => {
      if (next) setDeals(next);
      setHydrated(true);
    });
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(deals));
    } catch {
      // ignore storage errors
    }
  }, [deals, hydrated]);

  function addDeal(input: CreateDealInput): Deal {
    const createdAt = nowIso();
    const milestones = createInitialMilestones(createdAt);
    const status = statusFromMilestones(milestones, "awaiting_payment");
    const newDeal: Deal = {
      id: generateDealId(),
      title: input.title.trim(),
      description: input.description.trim(),
      buyerName: input.buyerName.trim(),
      buyerEmail: input.buyerEmail.trim(),
      sellerName: input.sellerName.trim(),
      sellerEmail: input.sellerEmail.trim(),
      amount: input.amount,
      currency: input.currency,
      deliveryDate: input.deliveryDate,
      terms: input.terms.trim(),
      status,
      createdAt,
      milestones,
      activity: [{ label: "Deal created (Awaiting Payment)", occurredAt: createdAt }],
      client: input.buyerName.trim(),
      dueDate: formatDueDate(input.deliveryDate),
    };

    setDeals((prev) => [newDeal, ...prev]);
    addNotification({
      type: "deal_created",
      title: "New deal created",
      message: `${newDeal.title} (${newDeal.id}) was created and is awaiting payment.`,
      href: `/deals/tracking?deal=${newDeal.id}`,
    });
    return newDeal;
  }

  function updateDeal(id: string, input: UpdateDealInput) {
    const existing = deals.find((d) => d.id === id);
    if (!existing) return;

    const changed: string[] = [];
    if (existing.title !== input.title.trim()) changed.push("details updated");
    if (existing.status !== input.status) changed.push(`status changed to ${input.status}`);
    if (existing.amount !== input.amount || existing.currency !== input.currency) changed.push("amount updated");
    if (existing.deliveryDate !== input.deliveryDate) changed.push("delivery date updated");
    const activityLabel =
      changed.length > 0 ? `Deal updated (${Array.from(new Set(changed)).join(", ")})` : "Deal updated";

    const updated: Deal = {
      ...existing,
      title: input.title.trim(),
      description: input.description.trim(),
      buyerName: input.buyerName.trim(),
      buyerEmail: input.buyerEmail.trim(),
      sellerName: input.sellerName.trim(),
      sellerEmail: input.sellerEmail.trim(),
      amount: input.amount,
      currency: input.currency,
      deliveryDate: input.deliveryDate,
      terms: input.terms.trim(),
      status: input.status,
      client: input.buyerName.trim(),
      dueDate: formatDueDate(input.deliveryDate),
      activity: [{ label: activityLabel, occurredAt: nowIso() }, ...existing.activity],
    };

    setDeals((prev) => prev.map((deal) => (deal.id === id ? updated : deal)));
    addNotification({
      type: "deal_updated",
      title: "Deal updated",
      message: `${updated.title} (${id}) was updated.`,
      href: `/deals/tracking?deal=${id}`,
    });
  }

  function cancelDeal(id: string) {
    const existing = deals.find((d) => d.id === id);
    if (!existing) return;
    if (existing.status !== "pending" && existing.status !== "awaiting_payment") return;

    const cancelled: Deal = {
      ...existing,
      status: "cancelled",
      activity: [{ label: "Deal cancelled", occurredAt: nowIso() }, ...existing.activity],
    };
    setDeals((prev) => prev.map((deal) => (deal.id === id ? cancelled : deal)));
    addNotification({
      type: "deal_cancelled",
      title: "Deal cancelled",
      message: `${existing.title} (${id}) was cancelled.`,
      href: `/deals`,
    });
  }

  function advanceMilestone(id: string) {
    const existing = deals.find((d) => d.id === id);
    if (!existing) return;
    const next = advanceDealMilestone(existing, nowIso());
    if (!next) return;

    setDeals((prev) => prev.map((deal) => (deal.id === id ? next : deal)));

    const href = `/deals/tracking?deal=${existing.id}`;
    const titleBase = `${existing.title} (${existing.id})`;
    if (next.status === "completed") {
      addNotification({ type: "deal_completed", title: "Deal completed", message: `${titleBase} was completed and funds were released.`, href });
    } else if (next.status === "ready_for_release") {
      addNotification({ type: "deal_ready_for_release", title: "Deal ready for release", message: `${titleBase} is ready for fund release.`, href });
    } else if (next.status === "awaiting_confirmation") {
      addNotification({ type: "buyer_confirmation", title: "Buyer confirmation required", message: `${titleBase} was marked as delivered and is awaiting buyer confirmation.`, href });
    } else if (next.status === "in_progress") {
      addNotification({ type: "payment_confirmed", title: "Payment confirmed", message: `Payment confirmed for ${titleBase}. Work is now in progress.`, href });
    } else {
      addNotification({ type: "milestone_completed", title: "Milestone completed", message: `A milestone was completed for ${titleBase}.`, href });
    }
  }

  return (
    <DealsContext.Provider value={{ deals, addDeal, updateDeal, cancelDeal, advanceMilestone }}>
      {children}
    </DealsContext.Provider>
  );
}

export function useDeals() {
  const context = useContext(DealsContext);
  if (!context) {
    throw new Error("useDeals must be used within a DealsProvider");
  }
  return context;
}
