"use client";

import { createContext, useContext, useState } from "react";
import { recentDeals as initialDeals } from "@/lib/mock-data";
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
};

const DealsContext = createContext<DealsContextValue | null>(null);

function generateDealId() {
  // Unique-ish readable ID for mock/local use.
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

  function addDeal(input: CreateDealInput): Deal {
    const createdAt = nowIso();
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
      status: "pending",
      createdAt,
      activity: [{ label: "Deal created (Pending)", occurredAt: createdAt }],
      client: input.buyerName.trim(),
      dueDate: formatDueDate(input.deliveryDate),
    };

    setDeals((prev) => [newDeal, ...prev]);
    return newDeal;
  }

  function updateDeal(id: string, input: UpdateDealInput) {
    setDeals((prev) =>
      prev.map((deal) => {
        if (deal.id !== id) return deal;
        const changed: string[] = [];
        if (deal.title !== input.title.trim()) changed.push("details updated");
        if (deal.status !== input.status) changed.push(`status changed to ${input.status}`);
        if (deal.amount !== input.amount || deal.currency !== input.currency) changed.push("amount updated");
        if (deal.deliveryDate !== input.deliveryDate) changed.push("delivery date updated");

        const activityLabel =
          changed.length > 0 ? `Deal updated (${Array.from(new Set(changed)).join(", ")})` : "Deal updated";

        return {
          ...deal,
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
          activity: [{ label: activityLabel, occurredAt: nowIso() }, ...deal.activity],
        };
      }),
    );
  }

  function cancelDeal(id: string) {
    setDeals((prev) =>
      prev.map((deal) => {
        if (deal.id !== id) return deal;
        if (deal.status !== "pending") return deal; // only pending deals can be cancelled
        return {
          ...deal,
          status: "cancelled",
          activity: [{ label: "Deal cancelled", occurredAt: nowIso() }, ...deal.activity],
        };
      }),
    );
  }

  return (
    <DealsContext.Provider value={{ deals, addDeal, updateDeal, cancelDeal }}>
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
