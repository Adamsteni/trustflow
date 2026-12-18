import Link from "next/link";
import { Calendar, ArrowUpRight } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { formatCurrency } from "@/lib/utils";
import type { Deal } from "@/types";

type RecentDealsProps = {
  deals: Deal[];
};

export function RecentDeals({ deals }: RecentDealsProps) {
  return (
    <div className="panel h-full">
      <div className="flex items-center justify-between gap-4 border-b border-border px-5 py-4 sm:px-6">
        <div>
          <h2 className="text-base font-semibold text-foreground">Recent deals</h2>
          <p className="mt-1 text-sm text-muted">Track your escrow agreements</p>
        </div>
        <Link href="/deals" className="inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:text-accent-hover">
          View all
          <ArrowUpRight size={15} />
        </Link>
      </div>

      <div className="divide-y divide-border-subtle">
        {deals.map((deal) => (
          <div key={deal.id} className="flex items-start justify-between gap-4 px-5 py-4 sm:px-6">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <p className="truncate text-sm font-medium text-foreground">{deal.title}</p>
                <Badge variant={deal.status} label={deal.status} />
              </div>
              <p className="mt-1 text-sm text-muted">{deal.client}</p>
              <div className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
                <Calendar size={13} />
                <span>Due {deal.dueDate}</span>
              </div>
            </div>

            <p className="shrink-0 text-sm font-semibold text-foreground">
              {formatCurrency(deal.amount, deal.currency)}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
