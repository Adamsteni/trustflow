"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowLeftRight,
  LayoutDashboard,
  PlusCircle,
  Settings,
  Briefcase,
  LogOut,
  X,
} from "lucide-react";
import { cn, getInitials } from "@/lib/utils";
import { useProfile } from "@/lib/profile";
import { signOut } from "@/lib/auth";
import { TrustFlowMark } from "@/components/brand/TrustFlowMark";

const navItems = [
  { label: "Overview", href: "/", icon: LayoutDashboard },
  { label: "Transactions", href: "/transactions", icon: ArrowLeftRight },
  { label: "My Deals", href: "/deals", icon: Briefcase },
  { label: "Create Deal", href: "/deals/create", icon: PlusCircle },
  { label: "Settings", href: "/settings", icon: Settings },
];

type SidebarProps = {
  collapsed: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
};

export function Sidebar({ collapsed, mobileOpen, onCloseMobile }: SidebarProps) {
  const pathname = usePathname();
  const profile = useProfile();

  return (
    <>
      {/* Mobile backdrop */}
      {mobileOpen && (
        <button
          aria-label="Close menu"
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex h-screen flex-col border-r border-border bg-surface-muted transition-all duration-200 lg:static lg:z-auto lg:translate-x-0",
          collapsed ? "lg:w-20" : "lg:w-72",
          mobileOpen ? "translate-x-0 w-72" : "-translate-x-full w-72",
        )}
      >
        {/* Brand */}
        <div className="flex h-18 items-center justify-between border-b border-border px-5">
          <Link href="/" className="flex items-center gap-3 overflow-hidden" onClick={onCloseMobile}>
            <TrustFlowMark className="h-11 w-11 shrink-0" />
            {!collapsed && (
              <div className="min-w-0">
                <p className="truncate text-base font-semibold tracking-tight text-foreground">
                  TrustFlow
                </p>
                <p className="truncate text-xs text-muted-foreground">Escrow dashboard</p>
              </div>
            )}
          </Link>

          <button
            aria-label="Close menu"
            className="rounded-lg p-2 text-muted hover:bg-surface hover:text-foreground lg:hidden"
            onClick={onCloseMobile}
          >
            <X size={18} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1.5 px-3 py-5">
          {!collapsed && (
            <p className="px-3 pb-2 text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">
              Menu
            </p>
          )}

          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname === item.href || pathname.startsWith(item.href + "/");

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onCloseMobile}
                title={collapsed ? item.label : undefined}
                className={cn(
                  "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-accent-soft text-accent"
                    : "text-muted hover:bg-surface hover:text-foreground",
                  collapsed && "lg:justify-center lg:px-0",
                )}
              >
                <Icon
                  size={19}
                  className={cn(
                    "shrink-0",
                    isActive ? "text-accent" : "text-muted-foreground group-hover:text-foreground",
                  )}
                />
                <span className={cn("truncate", collapsed && "lg:hidden")}>{item.label}</span>
                {isActive && !collapsed && (
                  <span className="ml-auto h-1.5 w-1.5 rounded-full bg-accent" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Bottom info */}
        <div className={cn("border-t border-border p-4", collapsed && "lg:px-3")}>
          <div
            className={cn(
              "rounded-xl border border-border bg-surface/60 p-3",
              collapsed && "lg:flex lg:justify-center lg:p-2.5",
            )}
          >
            <div className={cn("flex items-center gap-3", collapsed && "lg:gap-0")}>
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent/15 text-sm font-semibold text-accent">
                {getInitials(profile.name)}
              </div>
              {!collapsed && (
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-foreground">{profile.name}</p>
                  <p className="truncate text-xs text-muted-foreground">{profile.email}</p>
                </div>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={signOut}
            title={collapsed ? "Sign out" : undefined}
            className={cn(
              "mt-3 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted transition-colors hover:bg-surface hover:text-foreground",
              collapsed && "lg:justify-center lg:px-0",
            )}
          >
            <LogOut size={18} className="shrink-0" />
            <span className={cn(collapsed && "lg:hidden")}>Sign out</span>
          </button>
        </div>
      </aside>
    </>
  );
}
