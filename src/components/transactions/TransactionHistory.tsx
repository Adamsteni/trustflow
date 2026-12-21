"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  AlertCircle, ArrowLeftRight, CheckCircle2, ChevronLeft, ChevronRight,
  Clock3, Eye, Search, SearchX,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { formatCurrency } from "@/lib/utils";
import type { Transaction, TransactionStatus } from "@/types";
import { TransactionDetails } from "./TransactionDetails";

const PAGE_SIZE = 8;
const statuses: TransactionStatus[] = ["completed", "pending", "processing", "failed"];
type SortOrder = "newest" | "oldest" | "highest" | "lowest";
const inputStyle = "h-10 min-w-0 rounded-xl border border-border bg-surface-muted px-3 text-sm text-foreground outline-none focus:border-accent focus:ring-2 focus:ring-accent/15 ";

function SummaryCards({ transactions }: { transactions: Transaction[] }) {
  const cards = [
    { label: "Total Transactions", count: transactions.length, icon: ArrowLeftRight, color: "text-accent" },
    { label: "Successful Transactions", count: transactions.filter((tx) => tx.status === "completed").length, icon: CheckCircle2, color: "text-success" },
    { label: "Pending Transactions", count: transactions.filter((tx) => tx.status === "pending").length, icon: Clock3, color: "text-warning" },
    { label: "Failed Transactions", count: transactions.filter((tx) => tx.status === "failed").length, icon: AlertCircle, color: "text-danger" },
  ];

  return (
    <section aria-label="Transaction summary" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map(({ label, count, icon: Icon, color }) => (
        <div key={label} className="panel flex items-start justify-between gap-3 p-5">
          <div>
            <p className="text-sm font-medium text-muted">{label}</p>
            <p className="mt-3 text-3xl font-semibold tracking-tight text-foreground">{count}</p>
          </div>
          <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-surface-muted ${color}`}>
            <Icon size={20} aria-hidden="true" />
          </div>
        </div>
      ))}
    </section>
  );
}

export function TransactionHistory({ transactions }: { transactions: Transaction[] }) {
  const searchParams = useSearchParams();
  const txParam = searchParams.get("tx");
  const personParam = searchParams.get("person");

  const [query, setQuery] = useState(() => personParam ?? txParam ?? "");
  const [status, setStatus] = useState<TransactionStatus | "all">("all");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [minAmount, setMinAmount] = useState("");
  const [maxAmount, setMaxAmount] = useState("");
  const [sort, setSort] = useState<SortOrder>("newest");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Transaction | null>(null);
  const [prevTxParam, setPrevTxParam] = useState(txParam);
  const [prevPersonParam, setPrevPersonParam] = useState(personParam);
  if (txParam !== prevTxParam || personParam !== prevPersonParam) {
    setPrevTxParam(txParam);
    setPrevPersonParam(personParam);
    if (txParam) {
      const match = transactions.find((t) => t.id === txParam);
      if (match) {
        setSelected(match);
        setQuery(txParam);
        setPage(1);
      }
    } else if (personParam) {
      setQuery(personParam);
      setPage(1);
    }
  }

  // Dates are stored as ISO timestamps. Their first ten characters are the UTC date.
  const search = query.trim().toLowerCase();
  const filtered = transactions.filter((tx) => {
    const matchesSearch = [tx.id, tx.description, tx.buyer.name, tx.seller.name]
      .some((value) => value.toLowerCase().includes(search));
    const day = tx.occurredAt.slice(0, 10);
    const min = minAmount === "" ? null : Number(minAmount);
    const max = maxAmount === "" ? null : Number(maxAmount);
    const matchesAmount = (min === null || tx.amount >= min) && (max === null || tx.amount <= max);
    return matchesSearch && (status === "all" || tx.status === status)
      && (!from || day >= from) && (!to || day <= to) && matchesAmount;
  }).sort((a, b) => {
    if (sort === "highest") return b.amount - a.amount || b.occurredAt.localeCompare(a.occurredAt);
    if (sort === "lowest") return a.amount - b.amount || b.occurredAt.localeCompare(a.occurredAt);
    return sort === "newest" ? b.occurredAt.localeCompare(a.occurredAt) : a.occurredAt.localeCompare(b.occurredAt);
  });
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const visible = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  const hasFilters = Boolean(search || status !== "all" || from || to || minAmount || maxAmount);

  function resetFilters() {
    setQuery(""); setStatus("all"); setFrom(""); setTo(""); setMinAmount(""); setMaxAmount(""); setSort("newest"); setPage(1);
  }

  return (
    <div className="space-y-6">
      <SummaryCards transactions={transactions} />

      <section className="panel overflow-hidden" aria-labelledby="history-heading">
        <div className="border-b border-border px-5 py-5 sm:px-6">
          <h2 id="history-heading" className="text-lg font-semibold text-foreground">Transaction history</h2>
          <p className="mt-1 text-sm text-muted">Search and review escrow and payment activity.</p>
        </div>

        <div className="grid gap-4 border-b border-border p-5 sm:grid-cols-2 sm:px-6 xl:grid-cols-4">
          <label className="flex flex-col gap-1.5 text-xs font-medium text-muted sm:col-span-2">
            Search transactions
            <span className="relative">
              <Search size={16} aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input type="search" value={query} onChange={(e) => { setQuery(e.target.value); setPage(1); }}
                placeholder="Search ID, buyer, seller or description"
                className={`${inputStyle} w-full pl-9`} />
            </span>
          </label>
          <label className="flex flex-col gap-1.5 text-xs font-medium text-muted">
            Status
            <select className={inputStyle} value={status} onChange={(e) => { setStatus(e.target.value as TransactionStatus | "all"); setPage(1); }}>
              <option value="all">All statuses</option>
              {statuses.map((item) => <option key={item} value={item}>{item[0].toUpperCase() + item.slice(1)}</option>)}
            </select>
          </label>
          <label className="flex flex-col gap-1.5 text-xs font-medium text-muted">
            Sort by
            <select className={inputStyle} value={sort} onChange={(e) => { setSort(e.target.value as SortOrder); setPage(1); }}>
              <option value="newest">Date · newest first</option>
              <option value="oldest">Date · oldest first</option>
              <option value="highest">Amount · highest first</option>
              <option value="lowest">Amount · lowest first</option>
            </select>
          </label>
          <label className="flex flex-col gap-1.5 text-xs font-medium text-muted">
            From date (UTC)
            <input type="date" className={inputStyle} value={from} max={to || undefined}
              onChange={(e) => { setFrom(e.target.value); setPage(1); }} />
          </label>
          <label className="flex flex-col gap-1.5 text-xs font-medium text-muted">
            To date (UTC)
            <input type="date" className={inputStyle} value={to} min={from || undefined}
              onChange={(e) => { setTo(e.target.value); setPage(1); }} />
          </label>
          <label className="flex flex-col gap-1.5 text-xs font-medium text-muted">
            Min amount (USD)
            <input type="number" min="0" className={inputStyle} value={minAmount} placeholder="0"
              onChange={(e) => { setMinAmount(e.target.value); setPage(1); }} />
          </label>
          <label className="flex flex-col gap-1.5 text-xs font-medium text-muted">
            Max amount (USD)
            <input type="number" min="0" className={inputStyle} value={maxAmount} placeholder="Any"
              onChange={(e) => { setMaxAmount(e.target.value); setPage(1); }} />
          </label>
          {hasFilters && (
            <div className="flex items-end">
              <button type="button" onClick={resetFilters} className="h-10 rounded-xl px-3 text-sm font-medium text-accent hover:bg-accent-soft">Clear filters</button>
            </div>
          )}
        </div>

        <div aria-live="polite" className="sr-only">{filtered.length} transactions found</div>
        {visible.length === 0 ? (
          <div className="flex flex-col items-center px-6 py-14 text-center">
            <SearchX size={30} className="text-muted-foreground" aria-hidden="true" />
            <h3 className="mt-4 font-semibold">No transactions found</h3>
            <p className="mt-1 text-sm text-muted">Try a different search or adjust your filters.</p>
            {hasFilters && <button type="button" onClick={resetFilters} className="mt-4 rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-on-accent">Clear filters</button>}
          </div>
        ) : (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="border-b border-border bg-surface-muted/60 text-xs text-muted-foreground">
                  <tr>
                    {["Transaction ID", "Deal / Description", "Buyer", "Seller", "Amount", "Date", "Status", "Action"].map((heading) => (
                      <th key={heading} scope="col" className="whitespace-nowrap px-3 py-3 font-medium">{heading}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle">
                  {visible.map((tx) => (
                    <tr key={tx.id} className="transition-colors hover:bg-surface-hover/40">
                      <td className="whitespace-nowrap px-3 py-4 font-mono text-xs text-accent">{tx.id}</td>
                      <td className="px-3 py-4 font-medium text-foreground">{tx.description}</td>
                      <td className="px-3 py-4 text-muted">{tx.buyer.name}</td>
                      <td className="px-3 py-4 text-muted">{tx.seller.name}</td>
                      <td className="whitespace-nowrap px-3 py-4 font-medium text-foreground">{formatCurrency(tx.amount)}</td>
                      <td className="whitespace-nowrap px-3 py-4 text-muted">{tx.date}</td>
                      <td className="px-3 py-4"><Badge variant={tx.status} label={tx.status} /></td>
                      <td className="px-3 py-4">
                        <button type="button" onClick={() => setSelected(tx)} aria-label={`View details for ${tx.id}`}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-border px-2.5 py-1.5 text-xs font-medium text-muted hover:bg-surface-hover hover:text-foreground">
                          <Eye size={15} /> View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="divide-y divide-border-subtle md:hidden">
              {visible.map((tx) => (
                <article key={tx.id} className="space-y-3 px-5 py-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-mono text-xs text-accent">{tx.id}</p>
                      <h3 className="mt-1 font-medium">{tx.description}</h3>
                    </div>
                    <Badge variant={tx.status} label={tx.status} />
                  </div>
                  <p className="text-sm text-muted">{tx.buyer.name} → {tx.seller.name}</p>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div><p className="font-semibold">{formatCurrency(tx.amount)}</p><p className="text-xs text-muted">{tx.date}</p></div>
                    <button type="button" onClick={() => setSelected(tx)} className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-xs text-muted">
                      <Eye size={15} /> View details<span className="sr-only"> for {tx.id}</span>
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-5 py-4 sm:px-6">
          <p className="text-sm text-muted">
            {filtered.length ? `Showing ${(currentPage - 1) * PAGE_SIZE + 1}–${Math.min(currentPage * PAGE_SIZE, filtered.length)} of ${filtered.length}` : "Showing 0 transactions"}
          </p>
          {pageCount > 1 && (
            <nav aria-label="Transaction pages" className="flex items-center gap-2">
              <button type="button" disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)} aria-label="Previous page"
                className="rounded-lg border border-border p-2 text-muted hover:bg-surface-hover disabled:opacity-40"><ChevronLeft size={16} /></button>
              <span className="text-sm text-muted">Page {currentPage} of {pageCount}</span>
              <button type="button" disabled={currentPage === pageCount} onClick={() => setPage(currentPage + 1)} aria-label="Next page"
                className="rounded-lg border border-border p-2 text-muted hover:bg-surface-hover disabled:opacity-40"><ChevronRight size={16} /></button>
            </nav>
          )}
        </div>
      </section>
      {selected && <TransactionDetails transaction={selected} onDismiss={() => setSelected(null)} />}
    </div>
  );
}
