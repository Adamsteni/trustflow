import Link from "next/link";
import { Calendar, ArrowUpRight, ChevronRight } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { formatCurrency } from "@/lib/utils";
import { getCurrentMilestoneLabel } from "@/lib/milestones";
import type { Deal } from "@/types";

type RecentDealsProps = {
  deals: Deal[];
};

function progress(deal: Deal) {
  const total = deal.milestones?.length || 1;
  const completed = deal.milestones?.filter((m) => m.status === "completed").length || 0;
  return Math.round((completed / total) * 100);
}

export function RecentDeals({ deals }: RecentDealsProps) {
  return (
    <div className="panel h-full">
      <div className="flex items-center justify-between gap-4 border-b border-border px-5 py-4 sm:px-6">
        <div>
          <h2 className="text-base font-semibold text-foreground">Recent deals</h2>
          <p className="mt-1 text-sm text-muted">Track your escrow agreements and milestone progress</p>
        </div>
        <Link href="/deals" className="inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:text-accent-hover">
          View all
          <ArrowUpRight size={15} />
        </Link>
      </div>

      <div className="divide-y divide-border-subtle">
        {deals.map((deal) => {
          const pct = progress(deal);
          return (
            <Link
              key={deal.id}
              href={`/deals/tracking?deal=${deal.id}`}
              className="flex items-start justify-between gap-4 px-5 py-4 transition-colors hover:bg-surface-hover/30 sm:px-6"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="truncate text-sm font-medium text-foreground">{deal.title}</p>
                  <Badge variant={deal.status} />
                </div>
                <p className="mt-1 text-sm text-muted">{deal.client}</p>
                <p className="mt-1.5 text-xs text-muted-foreground">
                  Current milestone: <span className="text-muted">{getCurrentMilestoneLabel(deal.milestones)}</span>
                </p>
                <div className="mt-3 flex items-center gap-3">
                  <div className="h-1.5 max-w-[220px] flex-1 overflow-hidden rounded-full bg-border-subtle">
                    <div className="h-full rounded-full bg-accent" style={{ width: `${pct}%` }} />
                  </div>
                  <span className="text-[11px] text-muted-foreground">{pct}%</span>
                </div>
                <div className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Calendar size={13} />
                  <span>Due {deal.dueDate}</span>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-3">
                <p className="text-sm font-semibold text-foreground">
                  {formatCurrency(deal.amount, deal.currency)}
                </p>
                <ChevronRight size={16} className="text-muted-foreground" />
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
