import type { Deal, StatCardItem, Transaction } from "@/types";

export const stats: StatCardItem[] = [
  {
    label: "Total balance",
    value: "$128,430.00",
    change: "+12.5% from last month",
    trend: "up",
  },
  {
    label: "Active deals",
    value: "24",
    change: "6 awaiting action",
    trend: "neutral",
  },
  {
    label: "Completed transactions",
    value: "1,284",
    change: "+8.2% from last month",
    trend: "up",
  },
  {
    label: "Pending transactions",
    value: "$18,920.00",
    change: "-2.4% from last week",
    trend: "down",
  },
];

export const recentTransactions: Transaction[] = [
  {
    id: "TRX-1048",
    customer: "Acme Design Co.",
    email: "billing@acmedesign.com",
    type: "Escrow Deposit",
    amount: 4500,
    status: "completed",
    date: "Apr 18, 2026",
  },
  {
    id: "TRX-1047",
    customer: "NovaTech Solutions",
    email: "finance@novatech.io",
    type: "Milestone Release",
    amount: 2800,
    status: "pending",
    date: "Apr 17, 2026",
  },
  {
    id: "TRX-1046",
    customer: "Greenline Studio",
    email: "hello@greenline.studio",
    type: "Payout",
    amount: 1200,
    status: "completed",
    date: "Apr 16, 2026",
  },
  {
    id: "TRX-1045",
    customer: "BluePeak Agency",
    email: "accounts@bluepeak.co",
    type: "Refund",
    amount: 950,
    status: "failed",
    date: "Apr 15, 2026",
  },
  {
    id: "TRX-1044",
    customer: "Summit Ventures",
    email: "ops@summitventures.com",
    type: "Escrow Deposit",
    amount: 7600,
    status: "completed",
    date: "Apr 14, 2026",
  },
];

export const recentDeals: Deal[] = [
  {
    id: "DL-2201",
    title: "Website redesign escrow",
    client: "Acme Design Co.",
    amount: 12500,
    status: "active",
    dueDate: "Apr 28, 2026",
  },
  {
    id: "DL-2198",
    title: "Mobile app milestone 2",
    client: "NovaTech Solutions",
    amount: 8400,
    status: "pending",
    dueDate: "May 02, 2026",
  },
  {
    id: "DL-2195",
    title: "Brand identity package",
    client: "Greenline Studio",
    amount: 3200,
    status: "completed",
    dueDate: "Apr 10, 2026",
  },
  {
    id: "DL-2191",
    title: "Marketing campaign escrow",
    client: "Summit Ventures",
    amount: 15000,
    status: "active",
    dueDate: "May 12, 2026",
  },
];
