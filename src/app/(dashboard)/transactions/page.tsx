import { RecentTransactions } from "@/components/dashboard/RecentTransactions";
import { recentTransactions } from "@/lib/mock-data";

export default function TransactionsPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-accent">Transactions</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          Transactions
        </h1>
        <p className="mt-2 text-sm text-muted sm:text-base">
          Review deposits, payouts, refunds, and milestone releases.
        </p>
      </div>

      <RecentTransactions transactions={recentTransactions} />
    </div>
  );
}
