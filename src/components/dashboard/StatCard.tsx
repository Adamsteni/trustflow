import type { LucideIcon } from "lucide-react";
import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import { cn } from "@/lib/utils";

type StatCardProps = {
  label: string;
  value: string;
  change: string;
  trend: "up" | "down" | "neutral";
  icon: LucideIcon;
};

export function StatCard({ label, value, change, trend, icon: Icon }: StatCardProps) {
  const trendStyles = {
    up: "text-success",
    down: "text-danger",
    neutral: "text-muted",
  };

  const TrendIcon = trend === "up" ? ArrowUpRight : trend === "down" ? ArrowDownRight : Minus;

  return (
    <div className="panel p-5">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-sm font-medium text-muted">{label}</p>
          <p className="mt-3 text-xl font-semibold tracking-tight text-foreground 2xl:text-2xl">
            {value}
          </p>
        </div>
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent">
          <Icon size={20} />
        </div>
      </div>

      <div className={cn("mt-4 flex items-center gap-1.5 text-sm", trendStyles[trend])}>
        <TrendIcon size={15} />
        <span>{change}</span>
      </div>
    </div>
  );
}
