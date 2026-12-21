import Link from "next/link";
import { ArrowRightLeft, PlusCircle, Route } from "lucide-react";

const actions = [
  {
    label: "Create deal",
    description: "Set up a new escrow agreement",
    href: "/deals/create",
    icon: PlusCircle,
    primary: true,
  },
  {
    label: "Track deal progress",
    description: "View milestones and take next actions",
    href: "/deals/tracking",
    icon: Route,
    primary: false,
  },
  {
    label: "View transactions",
    description: "Review payment and escrow activity",
    href: "/transactions",
    icon: ArrowRightLeft,
    primary: false,
  },
];

export function QuickActions() {
  return (
    <div className="panel h-full">
      <div className="border-b border-border px-5 py-4 sm:px-6">
        <h2 className="text-base font-semibold text-foreground">Quick actions</h2>
        <p className="mt-1 text-sm text-muted">Common tasks you can do right now</p>
      </div>

      <div className="space-y-3 p-5 sm:p-6">
        {actions.map((action) => {
          const Icon = action.icon;
          return (
            <Link
              key={action.label}
              href={action.href}
              className={
                action.primary
                  ? "flex items-center gap-4 rounded-xl bg-accent px-4 py-3.5 text-on-accent transition hover:bg-accent-hover"
                  : "flex items-center gap-4 rounded-xl border border-border bg-surface-muted/40 px-4 py-3.5 transition hover:bg-surface-hover"
              }
            >
              <div
                className={
                  action.primary
                    ? "flex h-10 w-10 items-center justify-center rounded-lg bg-black/10"
                    : "flex h-10 w-10 items-center justify-center rounded-lg bg-accent-soft text-accent"
                }
              >
                <Icon size={18} />
              </div>
              <div className="min-w-0">
                <p className={action.primary ? "text-sm font-semibold" : "text-sm font-medium text-foreground"}>
                  {action.label}
                </p>
                <p className={action.primary ? "text-xs text-on-accent/80" : "text-xs text-muted-foreground"}>
                  {action.description}
                </p>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
