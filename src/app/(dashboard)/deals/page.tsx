"use client";

import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowUpRight,
  Ban,
  CheckCircle2,
  Clock3,
  Eye,
  Handshake,
  Pencil,
  PlusCircle,
  Search,
  SearchX,
  Wallet,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { DealDetails } from "@/components/deals/DealDetails";
import { EditDealModal } from "@/components/deals/EditDealModal";
import { useDeals } from "@/lib/deals-store";
import { formatCurrency, formatDateLong } from "@/lib/utils";
import { getCurrentMilestoneLabel } from "@/lib/milestones";
import type { Deal } from "@/types";

type StatusFilter = "all" | Deal["status"];
type SortOrder = "newest" | "oldest" | "amount_high" | "amount_low";

const statusFilters: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "awaiting_payment", label: "Awaiting Payment" },
  { value: "in_progress", label: "In Progress" },
  { value: "awaiting_confirmation", label: "Awaiting Confirmation" },
  { value: "ready_for_release", label: "Ready for Release" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
  { value: "disputed", label: "Disputed" },
];

function DealsPageContent() {
  const { deals, updateDeal, cancelDeal } = useDeals();
  const searchParams = useSearchParams();
  const personParam = searchParams.get("person");
  const qParam = searchParams.get("q");
  const [query, setQuery] = useState(() => personParam ?? qParam ?? "");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [sort, setSort] = useState<SortOrder>("newest");
  const [createdFrom, setCreatedFrom] = useState("");
  const [createdTo, setCreatedTo] = useState("");
  const [deliveryFrom, setDeliveryFrom] = useState("");
  const [deliveryTo, setDeliveryTo] = useState("");
  const [prevPerson, setPrevPerson] = useState(personParam);
  const [prevQ, setPrevQ] = useState(qParam);
  if (personParam !== prevPerson || qParam !== prevQ) {
    setPrevPerson(personParam);
    setPrevQ(qParam);
    const next = personParam ?? qParam ?? "";
    if (next) setQuery(next);
  }
  const [selectedDeal, setSelectedDeal] = useState<Deal | null>(null);
  const [editingDeal, setEditingDeal] = useState<Deal | null>(null);
  const [dealToCancel, setDealToCancel] = useState<Deal | null>(null);

  const summary = useMemo(() => {
    return {
      total: deals.length,
      active: deals.filter((d) => ["active", "in_progress", "awaiting_confirmation", "ready_for_release"].includes(d.status)).length,
      pending: deals.filter((d) => ["pending", "awaiting_payment"].includes(d.status)).length,
      completed: deals.filter((d) => d.status === "completed").length,
    };
  }, [deals]);

  const filteredDeals = useMemo(() => {
    const q = query.trim().toLowerCase();
    return deals
      .filter((deal) => {
        const matchesSearch =
          !q ||
          [deal.id, deal.title, deal.buyerName, deal.sellerName, deal.client].some((v) =>
            v.toLowerCase().includes(q),
          );
        const matchesStatus = status === "all" || deal.status === status;
        const createdDay = deal.createdAt.slice(0, 10);
        const matchesCreated = (!createdFrom || createdDay >= createdFrom) && (!createdTo || createdDay <= createdTo);
        const matchesDelivery = (!deliveryFrom || deal.deliveryDate >= deliveryFrom) && (!deliveryTo || deal.deliveryDate <= deliveryTo);
        return matchesSearch && matchesStatus && matchesCreated && matchesDelivery;
      })
      .sort((a, b) => {
        if (sort === "amount_high") return b.amount - a.amount || b.createdAt.localeCompare(a.createdAt);
        if (sort === "amount_low") return a.amount - b.amount || b.createdAt.localeCompare(a.createdAt);
        if (sort === "oldest") return a.createdAt.localeCompare(b.createdAt);
        return b.createdAt.localeCompare(a.createdAt); // newest
      });
  }, [deals, query, status, sort, createdFrom, createdTo, deliveryFrom, deliveryTo]);

  // Keep selected/editing deal in sync with latest store state.
  const liveSelectedDeal = selectedDeal ? deals.find((d) => d.id === selectedDeal.id) ?? null : null;
  const liveEditingDeal = editingDeal ? deals.find((d) => d.id === editingDeal.id) ?? null : null;

  function handleConfirmCancel() {
    if (!dealToCancel) return;
    cancelDeal(dealToCancel.id);
    setDealToCancel(null);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-accent">My Deals</p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            My Deals
          </h1>
          <p className="mt-2 text-sm text-muted sm:text-base">
            Manage your escrow agreements, review details, and track deal status.
          </p>
        </div>
        <Link
          href="/deals/create"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-on-accent hover:bg-accent-hover"
        >
          <PlusCircle size={16} />
          Create deal
        </Link>
      </div>

      {/* Summary cards */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard label="Total Deals" value={summary.total} icon={Wallet} iconClass="text-accent" />
        <SummaryCard label="Active Deals" value={summary.active} icon={Handshake} iconClass="text-accent" />
        <SummaryCard label="Pending Deals" value={summary.pending} icon={Clock3} iconClass="text-warning" />
        <SummaryCard label="Completed Deals" value={summary.completed} icon={CheckCircle2} iconClass="text-success" />
      </section>

      {/* Listing */}
      <section className="panel overflow-hidden">
        <div className="border-b border-border px-5 py-5 sm:px-6">
          <h2 className="text-lg font-semibold text-foreground">Deals</h2>
          <p className="mt-1 text-sm text-muted">Search, filter, and manage all deals.</p>
        </div>

        <div className="grid gap-4 border-b border-border p-5 sm:grid-cols-2 sm:px-6 xl:grid-cols-4">
          <label className="flex flex-col gap-1.5 text-xs font-medium text-muted sm:col-span-2">
            Search deals
            <span className="relative">
              <Search size={16} aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by title, ID, buyer or seller"
                className="h-10 w-full min-w-0 rounded-xl border border-border bg-surface-muted pl-9 pr-3 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-accent focus:ring-2 focus:ring-accent/15"
              />
            </span>
          </label>

          <label className="flex flex-col gap-1.5 text-xs font-medium text-muted">
            Status
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as StatusFilter)}
              className="h-10 min-w-0 rounded-xl border border-border bg-surface-muted px-3 text-sm text-foreground outline-none focus:border-accent focus:ring-2 focus:ring-accent/15 "
            >
              {statusFilters.map((item) => (
                <option key={item.value} value={item.value}>{item.label}</option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1.5 text-xs font-medium text-muted">
            Sort by
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as SortOrder)}
              className="h-10 min-w-0 rounded-xl border border-border bg-surface-muted px-3 text-sm text-foreground outline-none focus:border-accent focus:ring-2 focus:ring-accent/15 "
            >
              <option value="newest">Date — newest first</option>
              <option value="oldest">Date — oldest first</option>
              <option value="amount_high">Amount — highest first</option>
              <option value="amount_low">Amount — lowest first</option>
            </select>
          </label>

          <label className="flex flex-col gap-1.5 text-xs font-medium text-muted">
            Created from
            <input type="date" value={createdFrom} onChange={(e) => setCreatedFrom(e.target.value)} className="h-10 min-w-0 rounded-xl border border-border bg-surface-muted px-3 text-sm text-foreground outline-none focus:border-accent focus:ring-2 focus:ring-accent/15 " />
          </label>
          <label className="flex flex-col gap-1.5 text-xs font-medium text-muted">
            Created to
            <input type="date" value={createdTo} onChange={(e) => setCreatedTo(e.target.value)} className="h-10 min-w-0 rounded-xl border border-border bg-surface-muted px-3 text-sm text-foreground outline-none focus:border-accent focus:ring-2 focus:ring-accent/15 " />
          </label>
          <label className="flex flex-col gap-1.5 text-xs font-medium text-muted">
            Delivery from
            <input type="date" value={deliveryFrom} onChange={(e) => setDeliveryFrom(e.target.value)} className="h-10 min-w-0 rounded-xl border border-border bg-surface-muted px-3 text-sm text-foreground outline-none focus:border-accent focus:ring-2 focus:ring-accent/15 " />
          </label>
          <label className="flex flex-col gap-1.5 text-xs font-medium text-muted">
            Delivery to
            <input type="date" value={deliveryTo} onChange={(e) => setDeliveryTo(e.target.value)} className="h-10 min-w-0 rounded-xl border border-border bg-surface-muted px-3 text-sm text-foreground outline-none focus:border-accent focus:ring-2 focus:ring-accent/15 " />
          </label>

          {(query || status !== "all" || createdFrom || createdTo || deliveryFrom || deliveryTo) && (
            <div className="flex items-end">
              <button type="button" onClick={() => { setQuery(""); setStatus("all"); setSort("newest"); setCreatedFrom(""); setCreatedTo(""); setDeliveryFrom(""); setDeliveryTo(""); }} className="h-10 rounded-xl px-3 text-sm font-medium text-accent hover:bg-accent-soft">
                Clear filters
              </button>
            </div>
          )}
        </div>

        {filteredDeals.length === 0 ? (
          <div className="flex flex-col items-center px-6 py-14 text-center">
            <SearchX size={30} className="text-muted-foreground" aria-hidden="true" />
            <h3 className="mt-4 font-semibold text-foreground">No deals found</h3>
            <p className="mt-2 max-w-md text-sm text-muted">
              {deals.length === 0
                ? "You haven’t created any deals yet. Create your first escrow deal to get started."
                : "Try a different search or adjust your filters."}
            </p>
            {deals.length === 0 ? (
              <Link href="/deals/create" className="mt-4 inline-flex items-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-on-accent hover:bg-accent-hover">
                <PlusCircle size={16} /> Create deal
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => { setQuery(""); setStatus("all"); setSort("newest"); setCreatedFrom(""); setCreatedTo(""); setDeliveryFrom(""); setDeliveryTo(""); }}
                className="mt-4 rounded-xl border border-border bg-surface px-4 py-2 text-sm font-medium text-foreground hover:bg-surface-hover"
              >
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden overflow-x-auto lg:block">
              <table className="w-full min-w-[1080px] text-left text-sm">
                <thead className="border-b border-border bg-surface-muted/60 text-xs text-muted-foreground">
                  <tr>
                    {["Deal ID", "Title", "Buyer", "Seller", "Amount", "Delivery date", "Status", "Current milestone", "Actions"].map((h) => (
                      <th key={h} scope="col" className="whitespace-nowrap px-4 py-3 font-medium">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle">
                  {filteredDeals.map((deal) => (
                    <tr key={deal.id} className="transition-colors hover:bg-surface-hover/40">
                      <td className="whitespace-nowrap px-4 py-4 font-mono text-xs text-accent">{deal.id}</td>
                      <td className="px-4 py-4 font-medium text-foreground">{deal.title}</td>
                      <td className="px-4 py-4 text-muted">{deal.buyerName}</td>
                      <td className="px-4 py-4 text-muted">{deal.sellerName}</td>
                      <td className="whitespace-nowrap px-4 py-4 font-medium text-foreground">{formatCurrency(deal.amount, deal.currency)}</td>
                      <td className="whitespace-nowrap px-4 py-4 text-muted">{formatDateLong(deal.deliveryDate)}</td>
                      <td className="px-4 py-4"><Badge variant={deal.status} /></td>
                      <td className="px-4 py-4 text-sm text-muted">{getCurrentMilestoneLabel(deal.milestones)}</td>
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-2">
                          <ActionButton label="View" icon={Eye} onClick={() => setSelectedDeal(deal)} />
                          <ActionButton label="Edit" icon={Pencil} onClick={() => setEditingDeal(deal)} />
                          {(deal.status === "pending" || deal.status === "awaiting_payment") && (
                            <ActionButton label="Cancel" icon={Ban} onClick={() => setDealToCancel(deal)} danger />
                          )}
                          <Link
                            href={`/deals/tracking?deal=${deal.id}`}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-border px-2.5 py-1.5 text-xs font-medium text-muted hover:bg-surface-hover hover:text-foreground"
                            title="Track deal"
                          >
                            <ArrowUpRight size={14} />
                            <span className="hidden 2xl:inline">Track</span>
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile cards */}
            <div className="divide-y divide-border-subtle lg:hidden">
              {filteredDeals.map((deal) => (
                <article key={deal.id} className="space-y-3 px-5 py-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-mono text-xs text-accent">{deal.id}</p>
                      <h3 className="mt-1 font-medium text-foreground">{deal.title}</h3>
                      <p className="mt-1 text-sm text-muted">{deal.buyerName} → {deal.sellerName}</p>
                    </div>
                    <Badge variant={deal.status} />
                  </div>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <p className="text-xs text-muted-foreground">Amount</p>
                      <p className="font-medium text-foreground">{formatCurrency(deal.amount, deal.currency)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Delivery</p>
                      <p className="text-foreground">{formatDateLong(deal.deliveryDate)}</p>
                    </div>
                  </div>
                  <p className="text-xs text-muted"><span className="text-muted-foreground">Current milestone:</span> <span className="text-foreground">{getCurrentMilestoneLabel(deal.milestones)}</span></p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    <ActionButton label="View" icon={Eye} onClick={() => setSelectedDeal(deal)} />
                    <ActionButton label="Edit" icon={Pencil} onClick={() => setEditingDeal(deal)} />
                    {(deal.status === "pending" || deal.status === "awaiting_payment") && (
                      <ActionButton label="Cancel" icon={Ban} onClick={() => setDealToCancel(deal)} danger />
                    )}
                    <Link href={`/deals/tracking?deal=${deal.id}`} className="inline-flex items-center gap-1.5 rounded-lg border border-border px-2.5 py-1.5 text-xs font-medium text-muted hover:bg-surface-hover hover:text-foreground">
                      <ArrowUpRight size={14} /> Track
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}

        <div className="border-t border-border px-5 py-4 sm:px-6">
          <p className="text-sm text-muted">
            Showing <span className="font-medium text-foreground">{filteredDeals.length}</span> of{" "}
            <span className="font-medium text-foreground">{deals.length}</span> deals
          </p>
        </div>
      </section>

      {/* Details modal */}
      {liveSelectedDeal && (
        <DealDetails
          deal={liveSelectedDeal}
          onDismiss={() => setSelectedDeal(null)}
          onEdit={() => {
            setEditingDeal(liveSelectedDeal);
            setSelectedDeal(null);
          }}
        />
      )}

      {/* Edit modal */}
      {liveEditingDeal && (
        <EditDealModal
          deal={liveEditingDeal}
          onClose={() => setEditingDeal(null)}
          onSave={updateDeal}
        />
      )}

      {/* Cancel confirmation */}
      {dealToCancel && (
        <ConfirmCancelDialog
          deal={dealToCancel}
          onCancel={() => setDealToCancel(null)}
          onConfirm={handleConfirmCancel}
        />
      )}
    </div>
  );
}

function SummaryCard({
  label,
  value,
  icon: Icon,
  iconClass,
}: {
  label: string;
  value: number;
  icon: typeof Wallet;
  iconClass: string;
}) {
  return (
    <div className="panel flex items-start justify-between gap-3 p-5">
      <div>
        <p className="text-sm font-medium text-muted">{label}</p>
        <p className="mt-3 text-3xl font-semibold tracking-tight text-foreground">{value}</p>
      </div>
      <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-surface-muted ${iconClass}`}>
        <Icon size={20} aria-hidden="true" />
      </div>
    </div>
  );
}

function ActionButton({
  label,
  icon: Icon,
  onClick,
  danger,
}: {
  label: string;
  icon: typeof Eye;
  onClick: () => void;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
        danger
          ? "border-red-500/20 text-danger hover:bg-red-500/10"
          : "border-border text-muted hover:bg-surface-hover hover:text-foreground"
      }`}
    >
      <Icon size={14} />
      {label}
    </button>
  );
}

function ConfirmCancelDialog({
  deal,
  onCancel,
  onConfirm,
}: {
  deal: Deal;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 px-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="cancel-deal-title"
        className="w-full max-w-md rounded-2xl border border-border bg-surface p-6 shadow-2xl"
      >
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-500/10 text-danger">
            <AlertTriangle size={20} />
          </div>
          <div>
            <h2 id="cancel-deal-title" className="text-lg font-semibold text-foreground">Cancel this deal?</h2>
            <p className="mt-2 text-sm leading-6 text-muted">
              You’re about to cancel <span className="font-medium text-foreground">{deal.title}</span> ({deal.id}). This will mark it as cancelled.
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex items-center justify-center rounded-xl border border-border bg-surface px-4 py-2.5 text-sm font-medium text-foreground hover:bg-surface-hover"
          >
            Keep deal
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="inline-flex items-center justify-center rounded-xl bg-red-500/15 px-4 py-2.5 text-sm font-semibold text-danger hover:bg-red-500/20"
          >
            Cancel deal
          </button>
        </div>
      </div>
    </div>
  );
}


export default function DealsPage() {
  return (
    <Suspense fallback={<div className="panel px-6 py-10 text-sm text-muted">Loading deals...</div>}>
      <DealsPageContent />
    </Suspense>
  );
}
