"use client";

import { Bell, Menu, PanelLeftClose, PanelLeftOpen, Search } from "lucide-react";

type TopbarProps = {
  collapsed: boolean;
  onToggleCollapse: () => void;
  onOpenMobile: () => void;
};

export function Topbar({ collapsed, onToggleCollapse, onOpenMobile }: TopbarProps) {
  return (
    <header className="sticky top-0 z-30 flex h-18 items-center justify-between gap-4 border-b border-border bg-background/90 px-4 backdrop-blur-md sm:px-6">
      <div className="flex items-center gap-3">
        {/* Mobile menu */}
        <button
          aria-label="Open menu"
          onClick={onOpenMobile}
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-surface text-muted hover:text-foreground lg:hidden"
        >
          <Menu size={18} />
        </button>

        {/* Desktop collapse */}
        <button
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          onClick={onToggleCollapse}
          className="hidden h-10 w-10 items-center justify-center rounded-xl border border-border bg-surface text-muted hover:text-foreground lg:inline-flex"
        >
          {collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
        </button>

        {/* Search */}
        <div className="relative hidden sm:block">
          <Search
            size={16}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
          />
          <input
            type="search"
            placeholder="Search transactions, deals..."
            className="h-10 w-72 rounded-xl border border-border bg-surface pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground outline-none transition focus:border-accent/50 focus:ring-2 focus:ring-accent/15"
          />
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        {/* Mobile search button (simple placeholder visual) */}
        <button
          aria-label="Search"
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-surface text-muted hover:text-foreground sm:hidden"
        >
          <Search size={18} />
        </button>

        {/* Notification */}
        <button
          aria-label="Notifications"
          className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-surface text-muted hover:text-foreground"
        >
          <Bell size={18} />
          <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-accent" />
        </button>

        <div className="hidden h-8 w-px bg-border sm:block" />

        {/* Profile */}
        <button className="flex items-center gap-3 rounded-xl border border-transparent px-1 py-1 hover:bg-surface sm:border-border sm:bg-surface sm:px-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-accent/15 text-sm font-semibold text-accent">
            JA
          </div>
          <div className="hidden text-left md:block">
            <p className="text-sm font-medium text-foreground">John Adeyemi</p>
            <p className="text-xs text-muted-foreground">Admin</p>
          </div>
        </button>
      </div>
    </header>
  );
}
