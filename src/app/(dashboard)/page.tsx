"use client";

import { Clock3, Handshake, ReceiptText, Wallet } from "lucide-react";
import { StatCard } from "@/components/dashboard/StatCard";
import { RecentTransactions } from "@/components/dashboard/RecentTransactions";
import { RecentDeals } from "@/components/dashboard/RecentDeals";
import { QuickActions } from "@/components/dashboard/QuickActions";
import { recentTransactions, stats } from "@/lib/mock-data";
import { useDeals } from "@/lib/deals-store";
import { useProfile } from "@/lib/profile";

const statIcons = [Wallet, Handshake, ReceiptText, Clock3];

export default function OverviewPage() {
  const { deals } = useDeals();
  const profile = useProfile();

  const activeDealsCount = deals.filter((d) =>
    ["active", "in_progress", "awaiting_confirmation", "ready_for_release"].includes(d.status),
  ).length;
  const displayStats = stats.map((stat) =>
    stat.label === "Active deals" ? { ...stat, value: String(activeDealsCount) } : stat,
  );

  return (
    <div className="space-y-6">
      {/* Page heading */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-accent">Overview</p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            Welcome back, {profile.name.split(/\s+/)[0]}
          </h1>
          <p className="mt-2 text-sm text-muted sm:text-base">
            Here’s what’s happening with your escrow activity today.
          </p>
        </div>
        <div className="rounded-xl border border-border bg-surface px-4 py-2.5 text-sm text-muted">
          <span className="text-muted-foreground">Last updated: </span>
          <span className="font-medium text-foreground">Apr 18, 2026</span>
        </div>
      </div>

      {/* Stat cards */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {displayStats.map((stat, index) => {
          const Icon = statIcons[index] ?? Wallet;
          return (
            <StatCard
              key={stat.label}
              label={stat.label}
              value={stat.value}
              change={stat.change}
              trend={stat.trend}
              icon={Icon}
            />
          );
        })}
      </section>

      {/* Main content grid */}
      <section className="grid gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <RecentTransactions transactions={recentTransactions} />
        </div>
        <div className="xl:col-span-1">
          <QuickActions />
        </div>
      </section>

      {/* Recent deals */}
      <section>
        <RecentDeals deals={deals.slice(0, 4)} />
      </section>
    </div>
  );
}
