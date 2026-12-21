"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import {
  Bell,
  Briefcase,
  CheckCheck,
  CircleDollarSign,
  Clock3,
  Filter,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  ShieldCheck,
  Trash2,
  X,
} from "lucide-react";
import { useDeals } from "@/lib/deals-store";
import { useNotifications } from "@/lib/notifications-store";
import { transactionHistory } from "@/lib/transaction-data";
import { formatCurrency, getInitials } from "@/lib/utils";
import { useProfile } from "@/lib/profile";
import type { NotificationType } from "@/lib/notifications-store";
import { ThemeToggle } from "./ThemeToggle";

type TopbarProps = {
  collapsed: boolean;
  onToggleCollapse: () => void;
  onOpenMobile: () => void;
};

type SearchResult = {
  id: string;
  category: "Deals" | "Transactions" | "People";
  label: string;
  sublabel: string;
  href: string;
};

const notifTypeLabel: Record<NotificationType | "all", string> = {
  all: "All types",
  deal_created: "Deal created",
  deal_updated: "Deal updated",
  deal_cancelled: "Deal cancelled",
  payment_confirmed: "Payment confirmed",
  milestone_completed: "Milestone completed",
  buyer_confirmation: "Buyer confirmation",
  deal_ready_for_release: "Ready for release",
  deal_completed: "Deal completed",
  transaction_completed: "Transaction completed",
  info: "Info",
};

function notifIcon(type: NotificationType) {
  switch (type) {
    case "deal_created":
    case "deal_updated":
      return Briefcase;
    case "deal_cancelled":
      return X;
    case "payment_confirmed":
    case "transaction_completed":
      return CircleDollarSign;
    case "buyer_confirmation":
    case "milestone_completed":
      return Clock3;
    case "deal_ready_for_release":
    case "deal_completed":
      return ShieldCheck;
    default:
      return Bell;
  }
}

function formatTime(iso: string) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(iso));
}

export function Topbar({ collapsed, onToggleCollapse, onOpenMobile }: TopbarProps) {
  const router = useRouter();
  const profile = useProfile();
  const pathname = usePathname();
  const { deals } = useDeals();
  const { notifications, unreadCount, markRead, markAllRead, clearNotifications } = useNotifications();

  // Search
  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const searchRef = useRef<HTMLDivElement>(null);

  // Notifications
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifFilter, setNotifFilter] = useState<"all" | "unread" | "read">("all");
  const [notifType, setNotifType] = useState<NotificationType | "all">("all");
  const notifRef = useRef<HTMLDivElement>(null);

  // mobile search overlay
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);

  const [prevPathname, setPrevPathname] = useState(pathname);
  if (prevPathname !== pathname) {
    setPrevPathname(pathname);
    if (searchOpen) setSearchOpen(false);
    if (notifOpen) setNotifOpen(false);
    if (mobileSearchOpen) setMobileSearchOpen(false);
  }

  useEffect(() => {
    function onPointerDown(e: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
        setActiveIndex(-1);
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    }
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, []);

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [] as SearchResult[];

    const dealResults: SearchResult[] = deals
      .filter((d) => [d.id, d.title, d.buyerName, d.sellerName, d.buyerEmail, d.sellerEmail].some((v) => v.toLowerCase().includes(q)))
      .slice(0, 4)
      .map((d) => ({
        id: `deal-${d.id}`,
        category: "Deals" as const,
        label: d.title,
        sublabel: `${d.id} · ${d.buyerName} · ${d.sellerName}`,
        href: `/deals/tracking?deal=${d.id}`,
      }));

    const txResults: SearchResult[] = transactionHistory
      .filter((tx) => [tx.id, tx.description, tx.buyer.name, tx.seller.name, tx.buyer.email, tx.seller.email].some((v) => v.toLowerCase().includes(q)))
      .slice(0, 4)
      .map((tx) => ({
        id: `tx-${tx.id}`,
        category: "Transactions" as const,
        label: tx.description,
        sublabel: `${tx.id} · ${formatCurrency(tx.amount)} · ${tx.status}`,
        href: `/transactions?tx=${tx.id}`,
      }));

    const peopleMap = new Map<string, SearchResult>();
    for (const d of deals) {
      for (const [name, email, role] of [[d.buyerName, d.buyerEmail, "Buyer"] as const, [d.sellerName, d.sellerEmail, "Seller"] as const]) {
        if ([name, email].some((v) => v.toLowerCase().includes(q))) {
          const key = email.toLowerCase();
          if (!peopleMap.has(key)) {
            peopleMap.set(key, {
              id: `person-${key}`,
              category: "People",
              label: name,
              sublabel: `${role} · ${email}`,
              href: `/deals?person=${encodeURIComponent(name)}`,
            });
          }
        }
      }
    }
    for (const tx of transactionHistory) {
      for (const party of [tx.buyer, tx.seller]) {
        if ([party.name, party.email].some((v) => v.toLowerCase().includes(q))) {
          const key = party.email.toLowerCase();
          if (!peopleMap.has(key)) {
            peopleMap.set(key, {
              id: `person-${key}`,
              category: "People",
              label: party.name,
              sublabel: party.email,
              href: `/transactions?person=${encodeURIComponent(party.name)}`,
            });
          }
        }
      }
    }
    const peopleResults = Array.from(peopleMap.values()).slice(0, 4);

    return [...dealResults, ...txResults, ...peopleResults];
  }, [query, deals]);

  const groupedResults = useMemo(() => {
    const groups: { category: SearchResult["category"]; items: SearchResult[] }[] = [];
    for (const cat of ["Deals", "Transactions", "People"] as const) {
      const items = searchResults.filter((r) => r.category === cat);
      if (items.length) groups.push({ category: cat, items });
    }
    return groups;
  }, [searchResults]);

  const flatResults = useMemo(() => groupedResults.flatMap((g) => g.items), [groupedResults]);

  function navigateToResult(result: SearchResult) {
    router.push(result.href);
    setQuery("");
    setSearchOpen(false);
    setMobileSearchOpen(false);
    setActiveIndex(-1);
  }

  function onSearchKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (!searchResults.length) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => Math.min(i + 1, flatResults.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter" && activeIndex >= 0 && flatResults[activeIndex]) {
      e.preventDefault();
      navigateToResult(flatResults[activeIndex]);
    } else if (e.key === "Escape") {
      setSearchOpen(false);
      setMobileSearchOpen(false);
      setActiveIndex(-1);
    }
  }

  const filteredNotifications = useMemo(() => {
    return notifications.filter((n) => {
      if (notifFilter === "unread" && n.read) return false;
      if (notifFilter === "read" && !n.read) return false;
      if (notifType !== "all" && n.type !== notifType) return false;
      return true;
    });
  }, [notifications, notifFilter, notifType]);

  const searchDropdown = (mobile = false) => (
    <div className={`${mobile ? "" : "absolute left-0 top-[calc(100%+8px)]"} z-50 w-full overflow-hidden rounded-2xl border border-border bg-surface shadow-2xl`}>
      {query.trim().length === 0 ? (
        <div className="px-4 py-5 text-sm text-muted">Type to search deals, transactions, buyers, sellers, or IDs.</div>
      ) : flatResults.length === 0 ? (
        <div className="px-4 py-6 text-center">
          <p className="text-sm font-medium text-foreground">No results found</p>
          <p className="mt-1 text-sm text-muted">Try a different name, ID, or keyword.</p>
        </div>
      ) : (
        <div className="max-h-[22rem] overflow-y-auto py-2">
          {groupedResults.map((group) => (
            <div key={group.category}>
              <p className="px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">{group.category}</p>
              {group.items.map((item) => {
                const index = flatResults.findIndex((r) => r.id === item.id);
                const active = index === activeIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onMouseEnter={() => setActiveIndex(index)}
                    onClick={() => navigateToResult(item)}
                    className={`flex w-full items-start gap-3 px-4 py-2.5 text-left transition ${active ? "bg-surface-hover" : "hover:bg-surface-hover/60"}`}
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-foreground">{item.label}</p>
                      <p className="truncate text-xs text-muted">{item.sublabel}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <header className="sticky top-0 z-30 flex h-18 items-center justify-between gap-4 border-b border-border bg-background/90 px-4 backdrop-blur-md sm:px-6">
      <div className="flex items-center gap-3">
        <button aria-label="Open menu" onClick={onOpenMobile} className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-surface text-muted hover:text-foreground lg:hidden">
          <Menu size={18} />
        </button>

        <button aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"} onClick={onToggleCollapse} className="hidden h-10 w-10 items-center justify-center rounded-xl border border-border bg-surface text-muted hover:text-foreground lg:inline-flex">
          {collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
        </button>

        {/* Desktop global search */}
        <div ref={searchRef} className="relative hidden sm:block">
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={query}
            onChange={(e) => { setQuery(e.target.value); setSearchOpen(true); setActiveIndex(0); }}
            onFocus={() => setSearchOpen(true)}
            onKeyDown={onSearchKeyDown}
            placeholder="Search deals, transactions, people..."
            className="h-10 w-80 rounded-xl border border-border bg-surface pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground outline-none transition focus:border-accent/50 focus:ring-2 focus:ring-accent/15"
            aria-label="Global search"
          />
          {searchOpen && searchDropdown(false)}
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <ThemeToggle />
        {/* Mobile search button */}
        <button aria-label="Search" onClick={() => { setMobileSearchOpen((v) => !v); setNotifOpen(false); }} className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-surface text-muted hover:text-foreground sm:hidden">
          <Search size={18} />
        </button>

        {/* Notifications */}
        <div ref={notifRef} className="relative">
          <button
            aria-label="Notifications"
            aria-expanded={notifOpen}
            onClick={() => { setNotifOpen((v) => !v); setSearchOpen(false); setMobileSearchOpen(false); }}
            className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-surface text-muted hover:text-foreground"
          >
            <Bell size={18} />
            {unreadCount > 0 && (
              <span className="absolute -right-1 -top-1 flex min-w-[18px] items-center justify-center rounded-full bg-accent px-1 py-0.5 text-[10px] font-bold leading-none text-on-accent">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 top-[calc(100%+8px)] z-50 w-[min(24rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-border bg-surface shadow-2xl">
              <div className="border-b border-border px-4 py-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-semibold text-foreground">Notifications</h3>
                    <p className="mt-1 text-xs text-muted">{unreadCount} unread</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button type="button" onClick={markAllRead} className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-medium text-muted hover:bg-surface-hover hover:text-foreground" title="Mark all as read">
                      <CheckCheck size={14} /> <span className="hidden sm:inline">Mark all read</span>
                    </button>
                    <button type="button" onClick={clearNotifications} className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-medium text-muted hover:bg-surface-hover hover:text-foreground" title="Clear notifications">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <label className="flex flex-col gap-1 text-[11px] text-muted-foreground">
                    <span className="inline-flex items-center gap-1"><Filter size={11} /> Show</span>
                    <select value={notifFilter} onChange={(e) => setNotifFilter(e.target.value as "all" | "unread" | "read")} className="h-9 rounded-lg border border-border bg-surface-muted px-2 text-xs text-foreground outline-none ">
                      <option value="all">All</option>
                      <option value="unread">Unread</option>
                      <option value="read">Read</option>
                    </select>
                  </label>
                  <label className="flex flex-col gap-1 text-[11px] text-muted-foreground">
                    <span>Type</span>
                    <select value={notifType} onChange={(e) => setNotifType(e.target.value as NotificationType | "all")} className="h-9 rounded-lg border border-border bg-surface-muted px-2 text-xs text-foreground outline-none ">
                      {Object.entries(notifTypeLabel).map(([value, label]) => (
                        <option key={value} value={value}>{label}</option>
                      ))}
                    </select>
                  </label>
                </div>
              </div>

              <div className="max-h-[24rem] overflow-y-auto">
                {filteredNotifications.length === 0 ? (
                  <div className="px-4 py-10 text-center">
                    <Bell size={22} className="mx-auto text-muted-foreground" />
                    <p className="mt-3 text-sm font-medium text-foreground">No notifications</p>
                    <p className="mt-1 text-sm text-muted">You’re all caught up, or no notifications match this filter.</p>
                  </div>
                ) : (
                  <ul className="divide-y divide-border-subtle">
                    {filteredNotifications.map((n) => {
                      const Icon = notifIcon(n.type);
                      return (
                        <li key={n.id}>
                          <button
                            type="button"
                            onClick={() => {
                              markRead(n.id);
                              if (n.href) { router.push(n.href); setNotifOpen(false); }
                            }}
                            className={`flex w-full gap-3 px-4 py-3 text-left transition hover:bg-surface-hover/60 ${!n.read ? "bg-accent-soft/20" : ""}`}
                          >
                            <div className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${!n.read ? "bg-accent/15 text-accent" : "bg-surface-muted text-muted-foreground"}`}>
                              <Icon size={15} />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-start justify-between gap-2">
                                <p className={`text-sm ${!n.read ? "font-medium text-foreground" : "text-muted"}`}>{n.title}</p>
                                {!n.read && <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-accent" />}
                              </div>
                              <p className="mt-1 text-xs leading-5 text-muted">{n.message}</p>
                              <p className="mt-1.5 text-[11px] text-muted-foreground">{formatTime(n.createdAt)}</p>
                            </div>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="hidden h-8 w-px bg-border sm:block" />

        <Link href="/settings" aria-label="Profile settings" className="flex items-center gap-3 rounded-xl border border-transparent px-1 py-1 hover:bg-surface sm:border-border sm:bg-surface sm:px-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-accent/15 text-sm font-semibold text-accent">
            {getInitials(profile.name)}
          </div>
          <div className="hidden text-left md:block">
            <p className="text-sm font-medium text-foreground">{profile.name}</p>
            <p className="text-xs text-muted-foreground">{profile.role}</p>
          </div>
        </Link>
      </div>

      {/* Mobile search overlay */}
      {mobileSearchOpen && (
        <div className="absolute inset-x-0 top-full border-b border-border bg-background/95 p-4 backdrop-blur-md sm:hidden">
          <div className="relative">
            <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              value={query}
              onChange={(e) => { setQuery(e.target.value); setSearchOpen(true); setActiveIndex(0); }}
              onKeyDown={onSearchKeyDown}
              placeholder="Search deals, transactions, people..."
              className="h-10 w-full rounded-xl border border-border bg-surface pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:border-accent/50 focus:ring-2 focus:ring-accent/15"
              autoFocus
              aria-label="Global search"
            />
          </div>
          <div className="mt-3">
            {searchDropdown(true)}
          </div>
        </div>
      )}
    </header>
  );
}
