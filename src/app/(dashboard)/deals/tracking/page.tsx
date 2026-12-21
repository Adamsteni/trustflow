"use client";

import { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, ChevronRight, Clock3, Mail, Search, User, Wallet } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { DealTimeline } from "@/components/deals/DealTimeline";
import { useDeals } from "@/lib/deals-store";
import { formatCurrency, formatDateLong } from "@/lib/utils";
import { getCurrentMilestoneLabel } from "@/lib/milestones";
import type { Deal } from "@/types";

function progressForDeal(deal: Deal) {
  const total = deal.milestones.length || 1;
  const completed = deal.milestones.filter((m) => m.status === "completed").length;
  return { completed, total, percent: Math.round((completed / total) * 100) };
}

function TrackingContent() {
  const { deals, advanceMilestone } = useDeals();
  const searchParams = useSearchParams();
  const requestedId = searchParams.get("deal");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(requestedId);
  const [prevRequestedId, setPrevRequestedId] = useState(requestedId);
  if (requestedId !== prevRequestedId) {
    setPrevRequestedId(requestedId);
    if (requestedId) setSelectedId(requestedId);
  }

  const activeDeals = useMemo(
    () => deals.filter((d) => !["cancelled", "disputed"].includes(d.status)),
    [deals],
  );

  const visibleDeals = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return activeDeals;
    return activeDeals.filter((d) =>
      [d.id, d.title, d.buyerName, d.sellerName].some((v) => v.toLowerCase().includes(q)),
    );
  }, [activeDeals, query]);

  const selectedDeal: Deal | null = useMemo(() => {
    if (selectedId) {
      const found = deals.find((d) => d.id === selectedId);
      if (found) return found;
    }
    return activeDeals[0] ?? deals[0] ?? null;
  }, [deals, selectedId, activeDeals]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Link href="/deals" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-foreground">
            <ArrowLeft size={15} /> Back to My Deals
          </Link>
          <p className="mt-3 text-sm font-medium text-accent">Deal Tracking</p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            Milestones &amp; Deal Tracking
          </h1>
          <p className="mt-2 text-sm text-muted sm:text-base">
            Track escrow progress, review milestones, and take the next simulated action for each deal.
          </p>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[360px_minmax(0,1fr)]">
        {/* Left: deal list */}
        <section className="panel overflow-hidden">
          <div className="border-b border-border px-5 py-4">
            <h2 className="text-base font-semibold text-foreground">Active deals</h2>
            <p className="mt-1 text-sm text-muted">Select a deal to view its full timeline.</p>
            <label className="mt-4 flex flex-col gap-1.5 text-xs font-medium text-muted">
              Search
              <span className="relative">
                <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search deals"
                  className="h-10 w-full rounded-xl border border-border bg-surface-muted pl-9 pr-3 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-accent focus:ring-2 focus:ring-accent/15"
                />
              </span>
            </label>
          </div>

          <div className="max-h-[70vh] divide-y divide-border-subtle overflow-y-auto">
            {visibleDeals.length === 0 ? (
              <div className="px-5 py-10 text-center">
                <p className="text-sm font-medium text-foreground">No deals found</p>
                <p className="mt-1 text-sm text-muted">Try a different search, or create a new deal.</p>
              </div>
            ) : (
              visibleDeals.map((deal) => {
                const progress = progressForDeal(deal);
                const selected = selectedDeal?.id === deal.id;
                return (
                  <button
                    key={deal.id}
                    type="button"
                    onClick={() => setSelectedId(deal.id)}
                    className={`w-full px-5 py-4 text-left transition-colors ${selected ? "bg-accent-soft/40" : "hover:bg-surface-hover/40"}`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-mono text-[11px] text-accent">{deal.id}</p>
                        <p className="mt-1 truncate text-sm font-medium text-foreground">{deal.title}</p>
                      </div>
                      <ChevronRight size={16} className={`mt-1 shrink-0 ${selected ? "text-accent" : "text-muted-foreground"}`} />
                    </div>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <Badge variant={deal.status} />
                    </div>
                    <p className="mt-2 text-xs text-muted">
                      <span className="text-muted-foreground">Current:</span> {getCurrentMilestoneLabel(deal.milestones)}
                    </p>
                    <div className="mt-3">
                      <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                        <span>Progress</span>
                        <span>{progress.completed}/{progress.total}</span>
                      </div>
                      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-border-subtle">
                        <div className="h-full rounded-full bg-accent" style={{ width: `${progress.percent}%` }} />
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </section>

        {/* Right: timeline */}
        <section className="panel overflow-hidden">
          {!selectedDeal ? (
            <div className="px-6 py-14 text-center">
              <p className="text-sm font-medium text-foreground">No deal selected</p>
              <p className="mt-1 text-sm text-muted">Select a deal to see its milestone timeline.</p>
            </div>
          ) : (
            <>
              <div className="border-b border-border px-5 py-5 sm:px-6">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div>
                    <p className="font-mono text-xs text-accent">{selectedDeal.id}</p>
                    <h2 className="mt-2 text-xl font-semibold text-foreground">{selectedDeal.title}</h2>
                    <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">{selectedDeal.description}</p>
                  </div>
                  <Badge variant={selectedDeal.status} className="self-start" />
                </div>

                <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                  <InfoChip icon={Wallet} label="Amount" value={formatCurrency(selectedDeal.amount, selectedDeal.currency)} />
                  <InfoChip icon={Clock3} label="Delivery date" value={formatDateLong(selectedDeal.deliveryDate)} />
                  <InfoChip icon={User} label="Buyer" value={selectedDeal.buyerName} sub={selectedDeal.buyerEmail} />
                  <InfoChip icon={User} label="Seller" value={selectedDeal.sellerName} sub={selectedDeal.sellerEmail} />
                </div>
              </div>

              <div className="px-5 py-5 sm:px-6">
                <div className="mb-5 flex items-center justify-between gap-3">
                  <div>
                    <h3 className="text-base font-semibold text-foreground">Progress timeline</h3>
                    <p className="mt-1 text-sm text-muted">Milestones update the deal status automatically. Actions are simulated (no real payments).</p>
                  </div>
                </div>
                <DealTimeline deal={selectedDeal} onAdvance={advanceMilestone} />
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}

function InfoChip({ icon: Icon, label, value, sub }: { icon: typeof Wallet; label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-xl border border-border bg-surface-muted/40 p-3">
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <Icon size={13} />
        <span>{label}</span>
      </div>
      <p className="mt-2 text-sm font-medium text-foreground">{value}</p>
      {sub ? <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted break-all"><Mail size={11} className="shrink-0" />{sub}</p> : null}
    </div>
  );
}

export default function DealTrackingPage() {
  return (
    <Suspense fallback={<div className="panel px-6 py-10 text-sm text-muted">Loading deal tracking...</div>}>
      <TrackingContent />
    </Suspense>
  );
}
