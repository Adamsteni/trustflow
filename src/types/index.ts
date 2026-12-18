export type TransactionStatus = "completed" | "pending" | "failed";

export type DealStatus = "active" | "completed" | "pending" | "disputed";

export type Transaction = {
  id: string;
  customer: string;
  email: string;
  type: "Escrow Deposit" | "Payout" | "Refund" | "Milestone Release";
  amount: number;
  status: TransactionStatus;
  date: string;
};

export type Deal = {
  id: string;
  title: string;
  client: string;
  amount: number;
  status: DealStatus;
  dueDate: string;
};

export type StatCardItem = {
  label: string;
  value: string;
  change: string;
  trend: "up" | "down" | "neutral";
};
