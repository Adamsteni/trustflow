import { DashboardShell } from "@/components/layout/DashboardShell";
import { DealsProvider } from "@/lib/deals-store";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <DealsProvider>
      <DashboardShell>{children}</DashboardShell>
    </DealsProvider>
  );
}
