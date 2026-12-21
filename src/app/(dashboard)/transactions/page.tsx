import { Suspense } from "react";
import { TransactionHistory } from "@/components/transactions/TransactionHistory";
import { transactionHistory } from "@/lib/transaction-data";

export default function TransactionsPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-accent">Transactions</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          Transactions
        </h1>
        <p className="mt-2 text-sm text-muted sm:text-base">
          Review and track your escrow deposits, payouts, refunds, and milestone releases.
        </p>
      </div>

      <Suspense fallback={<div className="panel px-6 py-10 text-sm text-muted">Loading transactions...</div>}>
        <TransactionHistory transactions={transactionHistory} />
      </Suspense>
    </div>
  );
}
