import type { Transaction, TransactionStatus } from "@/types";

type MockRow = [
  id: string,
  description: string,
  buyer: string,
  seller: string,
  amount: number,
  occurredAt: string,
  status: TransactionStatus,
  type: Transaction["type"],
];

const rows: MockRow[] = [
  ["TRX-1048", "Website redesign escrow", "Acme Design Co.", "Pixel Works", 4500, "2026-04-18T14:30:00Z", "completed", "Escrow Deposit"],
  ["TRX-1047", "Mobile app milestone 2", "NovaTech Solutions", "App Harbor", 2800, "2026-04-17T11:15:00Z", "pending", "Milestone Release"],
  ["TRX-1046", "Brand identity package", "Greenline Studio", "Northstar Creative", 1200, "2026-04-16T09:45:00Z", "completed", "Payout"],
  ["TRX-1045", "Campaign deposit refund", "BluePeak Agency", "Atlas Media", 950, "2026-04-15T16:20:00Z", "failed", "Refund"],
  ["TRX-1044", "Marketing campaign escrow", "Summit Ventures", "Atlas Media", 7600, "2026-04-14T13:00:00Z", "completed", "Escrow Deposit"],
  ["TRX-1043", "Product photography", "Oak & Co.", "Studio Frame", 1850, "2026-04-13T10:10:00Z", "processing", "Payout"],
  ["TRX-1042", "Platform integration", "Cedar Systems", "App Harbor", 6200, "2026-04-12T15:40:00Z", "pending", "Escrow Deposit"],
  ["TRX-1041", "Landing page delivery", "BluePeak Agency", "Pixel Works", 2400, "2026-04-11T12:00:00Z", "completed", "Milestone Release"],
  ["TRX-1040", "Research report", "Summit Ventures", "Insight Labs", 3200, "2026-04-10T08:30:00Z", "processing", "Milestone Release"],
  ["TRX-1039", "Logo exploration refund", "Oak & Co.", "Northstar Creative", 600, "2026-04-09T14:10:00Z", "failed", "Refund"],
  ["TRX-1038", "Dashboard development", "Cedar Systems", "App Harbor", 9800, "2026-04-08T10:25:00Z", "completed", "Escrow Deposit"],
  ["TRX-1037", "Editorial design", "Greenline Studio", "Studio Frame", 1750, "2026-04-07T17:00:00Z", "pending", "Payout"],
  ["TRX-1036", "Analytics setup", "NovaTech Solutions", "Insight Labs", 4100, "2026-04-06T11:35:00Z", "completed", "Milestone Release"],
  ["TRX-1035", "Video production deposit", "Acme Design Co.", "Atlas Media", 5300, "2026-04-05T09:00:00Z", "processing", "Escrow Deposit"],
  ["TRX-1034", "Consulting payout", "Summit Ventures", "Cedar Advisory", 2100, "2026-04-04T14:50:00Z", "failed", "Payout"],
  ["TRX-1033", "Design system delivery", "BluePeak Agency", "Northstar Creative", 6800, "2026-04-03T12:15:00Z", "completed", "Milestone Release"],
];

function party(name: string) {
  const domain = name.toLowerCase().replace(/[^a-z0-9]/g, "");
  return { name, email: `billing@${domain}.example` };
}

function buildTransaction(row: MockRow): Transaction {
  const [id, description, buyer, seller, amount, occurredAt, status, type] = row;
  const timestamp = new Date(occurredAt).getTime();
  const earlier = (minutes: number) => new Date(timestamp - minutes * 60_000).toISOString();
  const statusLabel = {
    completed: "Transaction completed",
    pending: "Awaiting approval",
    processing: "Processing started",
    failed: "Transaction failed",
  }[status];

  return {
    id, description, amount, occurredAt, status, type,
    customer: buyer,
    email: party(buyer).email,
    buyer: party(buyer),
    seller: party(seller),
    date: new Intl.DateTimeFormat("en-US", {
      month: "short", day: "numeric", year: "numeric", timeZone: "UTC",
    }).format(new Date(occurredAt)),
    activity: [
      { label: statusLabel, occurredAt },
      ...(status === "completed" || status === "failed"
        ? [{ label: "Processing started", occurredAt: earlier(2) }]
        : []),
      { label: "Transaction created", occurredAt: earlier(5) },
    ],
  };
}

export const transactionHistory: Transaction[] = rows.map(buildTransaction);
