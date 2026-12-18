export type TransactionStatus = "completed" | "pending" | "processing" | "failed";

export type DealStatus = "active" | "completed" | "pending" | "disputed" | "cancelled";

export type Transaction = {
  id: string;
  customer: string;
  email: string;
  type: "Escrow Deposit" | "Payout" | "Refund" | "Milestone Release";
  amount: number;
  status: TransactionStatus;
  date: string;
  occurredAt: string;
  description: string;
  buyer: TransactionParty;
  seller: TransactionParty;
  activity: TransactionActivity[];
};

export type TransactionParty = {
  name: string;
  email: string;
};

export type TransactionActivity = {
  label: string;
  occurredAt: string;
};

export type DealActivity = {
  label: string;
  occurredAt: string; // ISO timestamp
};

export type Deal = {
  id: string;
  title: string;
  description: string;
  buyerName: string;
  buyerEmail: string;
  sellerName: string;
  sellerEmail: string;
  amount: number;
  currency: "NGN" | "USD";
  deliveryDate: string; // ISO date (YYYY-MM-DD)
  terms: string;
  status: DealStatus;
  createdAt: string; // ISO timestamp
  activity: DealActivity[];
  // Legacy/display helpers kept for existing dashboard cards
  client: string;
  dueDate: string;
};

export type StatCardItem = {
  label: string;
  value: string;
  change: string;
  trend: "up" | "down" | "neutral";
};
