import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { formatCurrency } from "@/lib/utils";
import type { Transaction } from "@/types";

type RecentTransactionsProps = {
  transactions: Transaction[];
};

export function RecentTransactions({ transactions }: RecentTransactionsProps) {
  return (
    <div className="panel overflow-hidden">
      <div className="flex items-center justify-between gap-4 border-b border-border px-5 py-4 sm:px-6">
        <div>
          <h2 className="text-base font-semibold text-foreground">Recent transactions</h2>
          <p className="mt-1 text-sm text-muted">Latest escrow and payment activity</p>
        </div>
        <Link href="/transactions" className="inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:text-accent-hover">
          View all
          <ArrowUpRight size={15} />
        </Link>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full text-left">
          <thead>
            <tr className="border-b border-border bg-surface-muted/40 text-xs uppercase tracking-[0.12em] text-muted-foreground">
              <th className="px-5 py-3 font-medium sm:px-6">Transaction</th>
              <th className="px-5 py-3 font-medium sm:px-6">Type</th>
              <th className="px-5 py-3 font-medium sm:px-6">Date</th>
              <th className="px-5 py-3 font-medium sm:px-6">Amount</th>
              <th className="px-5 py-3 font-medium sm:px-6">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-subtle">
            {transactions.map((tx) => (
              <tr key={tx.id} className="transition hover:bg-surface-hover/40">
                <td className="px-5 py-4 sm:px-6">
                  <div>
                    <p className="text-sm font-medium text-foreground">{tx.customer}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">{tx.id}</p>
                  </div>
                </td>
                <td className="px-5 py-4 text-sm text-muted sm:px-6">{tx.type}</td>
                <td className="px-5 py-4 text-sm text-muted sm:px-6">{tx.date}</td>
                <td className="px-5 py-4 text-sm font-medium text-foreground sm:px-6">
                  {formatCurrency(tx.amount)}
                </td>
                <td className="px-5 py-4 sm:px-6">
                  <Badge variant={tx.status} label={tx.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
