"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

export type NotificationType =
  | "deal_created"
  | "deal_updated"
  | "deal_cancelled"
  | "payment_confirmed"
  | "milestone_completed"
  | "buyer_confirmation"
  | "deal_ready_for_release"
  | "deal_completed"
  | "transaction_completed"
  | "info";

export type AppNotification = {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  createdAt: string; // ISO
  read: boolean;
  href?: string;
};

type NotificationsContextValue = {
  notifications: AppNotification[];
  unreadCount: number;
  addNotification: (input: Omit<AppNotification, "id" | "createdAt" | "read"> & { createdAt?: string }) => void;
  markRead: (id: string) => void;
  markAllRead: () => void;
  clearNotifications: () => void;
};

const NotificationsContext = createContext<NotificationsContextValue | null>(null);

const STORAGE_KEY = "trustflow-notifications-v1";

function uid() {
  return `ntf_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

const seedNotifications: AppNotification[] = [
  {
    id: "ntf_seed_1",
    type: "deal_ready_for_release",
    title: "Deal ready for release",
    message: "Brand identity package (DL-2195) was completed and funds were released.",
    createdAt: "2026-04-10T16:00:00Z",
    read: false,
    href: "/deals/tracking?deal=DL-2195",
  },
  {
    id: "ntf_seed_2",
    type: "payment_confirmed",
    title: "Payment confirmed",
    message: "Payment confirmed for Website redesign escrow (DL-2201). Work is now in progress.",
    createdAt: "2026-04-11T10:00:00Z",
    read: false,
    href: "/deals/tracking?deal=DL-2201",
  },
  {
    id: "ntf_seed_3",
    type: "deal_created",
    title: "New deal created",
    message: "Mobile app milestone 2 (DL-2198) was created and is awaiting payment.",
    createdAt: "2026-04-12T11:30:00Z",
    read: true,
    href: "/deals/tracking?deal=DL-2198",
  },
];

export function NotificationsProvider({ children }: { children: React.ReactNode }) {
  const [notifications, setNotifications] = useState<AppNotification[]>(seedNotifications);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let next: AppNotification[] | null = null;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as AppNotification[];
        if (Array.isArray(parsed)) next = parsed;
      }
    } catch {
      // ignore bad local data
    }
    queueMicrotask(() => {
      if (next) setNotifications(next);
      setHydrated(true);
    });
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(notifications));
    } catch {
      // ignore storage errors
    }
  }, [notifications, hydrated]);

  const addNotification = useCallback((input: Omit<AppNotification, "id" | "createdAt" | "read"> & { createdAt?: string }) => {
    const notification: AppNotification = {
      id: uid(),
      createdAt: input.createdAt ?? new Date().toISOString(),
      read: false,
      type: input.type,
      title: input.title,
      message: input.message,
      href: input.href,
    };
    setNotifications((prev) => [notification, ...prev].slice(0, 50));
  }, []);

  const markRead = useCallback((id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  }, []);

  const markAllRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const clearNotifications = useCallback(() => {
    setNotifications([]);
  }, []);

  const unreadCount = useMemo(() => notifications.filter((n) => !n.read).length, [notifications]);

  const value = useMemo(
    () => ({ notifications, unreadCount, addNotification, markRead, markAllRead, clearNotifications }),
    [notifications, unreadCount, addNotification, markRead, markAllRead, clearNotifications],
  );

  return <NotificationsContext.Provider value={value}>{children}</NotificationsContext.Provider>;
}

export function useNotifications() {
  const ctx = useContext(NotificationsContext);
  if (!ctx) throw new Error("useNotifications must be used within NotificationsProvider");
  return ctx;
}
