"use client";

import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { formatCurrency } from "@/lib/utils";
import type { Transaction } from "@/types";

function formatActivityTime(value: string) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short", day: "numeric", year: "numeric",
    hour: "numeric", minute: "2-digit", timeZone: "UTC",
  }).format(new Date(value)) + " UTC";
}

export function TransactionDetails({
  transaction,
  onDismiss,
}: {
  transaction: Transaction;
  onDismiss: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="transaction-details-title"
      onCancel={(event) => { event.preventDefault(); onDismiss(); }}
      onClick={(event) => { if (event.target === event.currentTarget) onDismiss(); }}
      className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%_-_2rem)] max-w-lg overflow-y-auto rounded-2xl border border-border bg-surface p-0 text-foreground shadow-2xl backdrop:bg-black/65"
    >
      <div className="p-5 sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-widest text-accent">Transaction</p>
            <h2 id="transaction-details-title" className="mt-2 text-xl font-semibold">Transaction details</h2>
          </div>
          <button type="button" onClick={onDismiss} aria-label="Close transaction details"
            className="rounded-lg border border-border p-2 text-muted hover:bg-surface-hover hover:text-foreground">
            <X size={18} />
          </button>
        </div>

        <div className="mt-5 rounded-xl border border-border bg-surface-muted p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-sm text-muted">{transaction.id}</span>
            <Badge variant={transaction.status} label={transaction.status} />
          </div>
          <p className="mt-3 text-2xl font-semibold">{formatCurrency(transaction.amount)}</p>
          <p className="mt-1 text-sm text-muted">{transaction.description}</p>
        </div>

        <dl className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <dt className="text-xs text-muted-foreground">Buyer</dt>
            <dd className="mt-1 text-sm font-medium">{transaction.buyer.name}</dd>
            <dd className="break-all text-xs text-muted">{transaction.buyer.email}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Seller</dt>
            <dd className="mt-1 text-sm font-medium">{transaction.seller.name}</dd>
            <dd className="break-all text-xs text-muted">{transaction.seller.email}</dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-xs text-muted-foreground">Transaction date</dt>
            <dd className="mt-1 text-sm">{formatActivityTime(transaction.occurredAt)}</dd>
          </div>
        </dl>

        <section className="mt-6 border-t border-border pt-5" aria-label="Transaction activity">
          <h3 className="font-semibold">Activity timeline</h3>
          <ol className="mt-4 space-y-4">
            {transaction.activity.map((activity, index) => (
              <li key={activity.label + activity.occurredAt} className="flex gap-3">
                <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-accent" aria-hidden="true" />
                <div>
                  <p className={index === 0 ? "text-sm font-medium" : "text-sm text-muted"}>{activity.label}</p>
                  <p className="text-xs text-muted-foreground">{formatActivityTime(activity.occurredAt)}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </dialog>
  );
}
