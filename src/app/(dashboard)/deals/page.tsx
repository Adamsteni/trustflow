import { RecentDeals } from "@/components/dashboard/RecentDeals";
import { recentDeals } from "@/lib/mock-data";

export default function DealsPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-accent">My Deals</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          My Deals
        </h1>
        <p className="mt-2 text-sm text-muted sm:text-base">
          Manage your escrow agreements and track deal progress.
        </p>
      </div>

      <RecentDeals deals={recentDeals} />
    </div>
  );
}
