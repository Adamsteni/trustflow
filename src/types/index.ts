export type TransactionStatus = "completed" | "pending" | "processing" | "failed";

export type DealStatus =
  | "pending"
  | "awaiting_payment"
  | "active"
  | "in_progress"
  | "awaiting_confirmation"
  | "ready_for_release"
  | "completed"
  | "disputed"
  | "cancelled";

export type MilestoneStatus = "completed" | "in_progress" | "pending";

export type MilestoneKey =
  | "deal_created"
  | "payment_awaited"
  | "payment_confirmed"
  | "delivery_in_progress"
  | "buyer_confirmation"
  | "funds_released"
  | "deal_completed";

export type DealMilestone = {
  key: MilestoneKey;
  title: string;
  description: string;
  status: MilestoneStatus;
  occurredAt?: string; // ISO timestamp when completed/entered
  responsible: "System" | "Buyer" | "Seller" | "Platform";
  actionLabel?: string; // simulated action label for the next step
};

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
  milestones: DealMilestone[];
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
