import { AuthGuard } from "@/components/auth/AuthGuard";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { DealsProvider } from "@/lib/deals-store";
import { NotificationsProvider } from "@/lib/notifications-store";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthGuard>
      <NotificationsProvider>
        <DealsProvider>
          <DashboardShell>{children}</DashboardShell>
        </DealsProvider>
      </NotificationsProvider>
    </AuthGuard>
  );
}
