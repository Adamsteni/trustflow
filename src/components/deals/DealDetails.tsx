"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowUpRight, Calendar, Mail, User, X } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { formatCurrency, formatDateLong } from "@/lib/utils";
import { getCurrentMilestoneLabel } from "@/lib/milestones";
import type { Deal } from "@/types";

function formatActivityTime(value: string) {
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

export function DealDetails({
  deal,
  onDismiss,
  onEdit,
}: {
  deal: Deal;
  onDismiss: () => void;
  onEdit: () => void;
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
      aria-labelledby="deal-details-title"
      onCancel={(event) => {
        event.preventDefault();
        onDismiss();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onDismiss();
      }}
      className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%_-_2rem)] max-w-2xl overflow-y-auto rounded-2xl border border-border bg-surface p-0 text-foreground shadow-2xl backdrop:bg-black/65"
    >
      <div className="p-5 sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-widest text-accent">Deal</p>
            <h2 id="deal-details-title" className="mt-2 text-xl font-semibold">
              {deal.title}
            </h2>
            <p className="mt-1 font-mono text-xs text-muted-foreground">{deal.id}</p>
          </div>
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Close deal details"
            className="rounded-lg border border-border p-2 text-muted hover:bg-surface-hover hover:text-foreground"
          >
            <X size={18} />
          </button>
        </div>

        <div className="mt-5 rounded-xl border border-border bg-surface-muted p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-2xl font-semibold">{formatCurrency(deal.amount, deal.currency)}</p>
              <p className="mt-1 text-sm text-muted">Agreed amount ({deal.currency})</p>
            </div>
            <Badge variant={deal.status} />
          </div>
          <div className="mt-4 border-t border-border pt-4">
            <p className="text-xs font-medium uppercase tracking-[0.08em] text-muted-foreground">Current milestone</p>
            <p className="mt-1 text-sm text-foreground">{getCurrentMilestoneLabel(deal.milestones)}</p>
          </div>
        </div>

        <div className="mt-5 space-y-5">
          <section>
            <h3 className="text-sm font-semibold text-foreground">Description</h3>
            <p className="mt-2 text-sm leading-6 text-muted whitespace-pre-wrap">{deal.description}</p>
          </section>

          <div className="grid gap-4 sm:grid-cols-2">
            <section className="rounded-xl border border-border bg-surface-muted/40 p-4">
              <h3 className="text-sm font-semibold text-foreground">Buyer</h3>
              <div className="mt-3 space-y-2 text-sm">
                <p className="flex items-center gap-2 text-foreground"><User size={14} className="text-muted-foreground" /> {deal.buyerName}</p>
                <p className="flex items-center gap-2 text-muted break-all"><Mail size={14} className="text-muted-foreground" /> {deal.buyerEmail}</p>
              </div>
            </section>

            <section className="rounded-xl border border-border bg-surface-muted/40 p-4">
              <h3 className="text-sm font-semibold text-foreground">Seller</h3>
              <div className="mt-3 space-y-2 text-sm">
                <p className="flex items-center gap-2 text-foreground"><User size={14} className="text-muted-foreground" /> {deal.sellerName}</p>
                <p className="flex items-center gap-2 text-muted break-all"><Mail size={14} className="text-muted-foreground" /> {deal.sellerEmail}</p>
              </div>
            </section>
          </div>

          <dl className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-border bg-surface-muted/40 p-4">
              <dt className="text-xs font-medium uppercase tracking-[0.08em] text-muted-foreground">Created date</dt>
              <dd className="mt-2 flex items-center gap-2 text-sm text-foreground">
                <Calendar size={14} className="text-muted-foreground" />
                {formatDateLong(deal.createdAt)}
              </dd>
            </div>
            <div className="rounded-xl border border-border bg-surface-muted/40 p-4">
              <dt className="text-xs font-medium uppercase tracking-[0.08em] text-muted-foreground">Expected delivery date</dt>
              <dd className="mt-2 flex items-center gap-2 text-sm text-foreground">
                <Calendar size={14} className="text-muted-foreground" />
                {formatDateLong(deal.deliveryDate)}
              </dd>
            </div>
          </dl>

          <section className="rounded-xl border border-border bg-surface-muted/40 p-4">
            <h3 className="text-sm font-semibold text-foreground">Terms and conditions</h3>
            <p className="mt-2 text-sm leading-6 text-muted whitespace-pre-wrap">{deal.terms}</p>
          </section>

          <section className="border-t border-border pt-5" aria-label="Deal activity history">
            <h3 className="font-semibold">Deal activity history</h3>
            <ol className="mt-4 space-y-4">
              {deal.activity.map((activity, index) => (
                <li key={activity.label + activity.occurredAt + index} className="flex gap-3">
                  <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-accent" aria-hidden="true" />
                  <div>
                    <p className={index === 0 ? "text-sm font-medium text-foreground" : "text-sm text-muted"}>
                      {activity.label}
                    </p>
                    <p className="text-xs text-muted-foreground">{formatActivityTime(activity.occurredAt)}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        </div>

        <div className="mt-6 flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:justify-between">
          <Link
            href={`/deals/tracking?deal=${deal.id}`}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-border bg-surface px-4 py-2.5 text-sm font-medium text-foreground hover:bg-surface-hover"
          >
            Track deal progress
            <ArrowUpRight size={15} />
          </Link>
          <div className="flex flex-col-reverse gap-3 sm:flex-row">
            <button
              type="button"
              onClick={onDismiss}
              className="inline-flex items-center justify-center rounded-xl border border-border bg-surface px-4 py-2.5 text-sm font-medium text-foreground hover:bg-surface-hover"
            >
              Close
            </button>
            <button
              type="button"
              onClick={onEdit}
              className="inline-flex items-center justify-center rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-on-accent hover:bg-accent-hover"
            >
              Edit deal
            </button>
          </div>
        </div>
      </div>
    </dialog>
  );
}
