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
    up: "text-emerald-400",
    down: "text-red-400",
    neutral: "text-muted",
  };

  const TrendIcon = trend === "up" ? ArrowUpRight : trend === "down" ? ArrowDownRight : Minus;

  return (
    <div className="panel p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-muted">{label}</p>
          <p className="mt-3 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            {value}
          </p>
        </div>
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent">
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
