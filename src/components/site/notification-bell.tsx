"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Bell, CalendarDays, CheckCheck, CreditCard, Star } from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { apiErrorMessage, authenticatedApiFetch } from "@/lib/authenticated-api";

type Notification = {
  _id: string;
  type: "booking" | "payment" | "review" | "system";
  title: string;
  message: string;
  link: string;
  read: boolean;
  createdAt: string;
};

type NotificationResponse = {
  success: true;
  notifications: Notification[];
  unreadCount: number;
};

const typeIcons = {
  booking: CalendarDays,
  payment: CreditCard,
  review: Star,
  system: Bell,
};

function formatWhen(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-BD", { dateStyle: "medium", timeStyle: "short" }).format(date);
}

export function NotificationBell() {
  const { data: session } = authClient.useSession();
  const userId = session?.user?.id;
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  const load = useCallback(async () => {
    if (!userId) return;
    setIsLoading(true);
    try {
      const response = await authenticatedApiFetch("/api/notifications");
      if (!response.ok) return;
      const result = (await response.json()) as NotificationResponse;
      setNotifications(result.notifications);
      setUnreadCount(result.unreadCount);
    } catch {
      // Silent refresh failure: the bell will retry on the next poll.
    } finally {
      setIsLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    if (!userId) {
      setNotifications([]);
      setUnreadCount(0);
      return;
    }
    void load();
    const timer = window.setInterval(() => { void load(); }, 30000);
    return () => window.clearInterval(timer);
  }, [load, userId]);

  async function markRead(notification: Notification) {
    if (notification.read) return;
    setNotifications((items) =>
      items.map((item) => (item._id === notification._id ? { ...item, read: true } : item)),
    );
    setUnreadCount((count) => Math.max(0, count - 1));
    try {
      const response = await authenticatedApiFetch(
        `/api/notifications/${encodeURIComponent(notification._id)}/read`,
        { method: "PATCH" },
      );
      if (!response.ok) {
        toast.error(await apiErrorMessage(response, "Couldn’t update the notification."));
        void load();
      }
    } catch {
      toast.error("Couldn’t update the notification.");
      void load();
    }
  }

  async function markAllRead() {
    if (unreadCount === 0) return;
    const previous = notifications;
    setNotifications((items) => items.map((item) => ({ ...item, read: true })));
    setUnreadCount(0);
    try {
      const response = await authenticatedApiFetch("/api/notifications/read-all", { method: "PATCH" });
      if (!response.ok) {
        toast.error(await apiErrorMessage(response, "Couldn’t mark notifications as read."));
        setNotifications(previous);
        void load();
        return;
      }
      toast.success("All notifications marked as read.");
    } catch {
      toast.error("Couldn’t mark notifications as read.");
      setNotifications(previous);
      void load();
    }
  }

  if (!session?.user) return null;

  return (
    <details
      className="relative"
      onToggle={(event) => {
        if (event.currentTarget.open) void load();
      }}
    >
      <summary
        aria-label={unreadCount > 0 ? `Notifications, ${unreadCount} unread` : "Notifications"}
        className="relative flex size-11 cursor-pointer list-none items-center justify-center rounded-full border border-border bg-card text-foreground outline-none transition hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden"
      >
        <Bell aria-hidden="true" className="size-[1.15rem]" />
        {unreadCount > 0 && (
          <span className="absolute -right-0.5 -top-0.5 grid min-w-5 place-items-center rounded-full bg-primary px-1 text-[0.65rem] font-bold leading-5 text-primary-foreground shadow-sm">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </summary>
      <div className="absolute right-0 top-[calc(100%+0.6rem)] z-50 w-[min(22rem,calc(100vw-2.5rem))] overflow-hidden rounded-2xl border border-border bg-card shadow-xl">
        <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
          <div>
            <p className="text-sm font-semibold text-foreground">Notifications</p>
            <p className="text-xs text-muted-foreground">
              {unreadCount > 0 ? `${unreadCount} unread` : "You’re all caught up"}
            </p>
          </div>
          <button
            className="inline-flex min-h-9 items-center gap-1.5 rounded-full px-2.5 text-xs font-semibold text-primary transition hover:bg-secondary/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:opacity-50"
            disabled={unreadCount === 0}
            onClick={() => void markAllRead()}
            type="button"
          >
            <CheckCheck aria-hidden="true" className="size-3.5" />
            Mark all read
          </button>
        </div>
        {isLoading && notifications.length === 0 ? (
          <div aria-busy="true" className="space-y-2 p-4">
            {[1, 2, 3].map((item) => (
              <div className="h-16 animate-pulse rounded-xl bg-muted" key={item} />
            ))}
            <span className="sr-only">Loading notifications…</span>
          </div>
        ) : notifications.length === 0 ? (
          <div className="px-5 py-9 text-center">
            <Bell aria-hidden="true" className="mx-auto size-6 text-muted-foreground/60" />
            <p className="mt-3 text-sm font-medium text-foreground">No notifications yet</p>
            <p className="mt-1 text-xs leading-5 text-muted-foreground">
              Booking updates and payment confirmations will appear here.
            </p>
          </div>
        ) : (
          <ul className="max-h-96 divide-y divide-border overflow-y-auto">
            {notifications.map((notification) => {
              const Icon = typeIcons[notification.type] ?? Bell;
              return (
                <li key={notification._id}>
                  <Link
                    className={`flex gap-3 px-4 py-3 transition hover:bg-muted/70 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring ${
                      notification.read ? "bg-transparent" : "bg-secondary/35"
                    }`}
                    href={notification.link || "/"}
                    onClick={() => { void markRead(notification); }}
                  >
                    <span className={`mt-0.5 grid size-9 shrink-0 place-items-center rounded-xl ${
                      notification.read ? "bg-muted text-muted-foreground" : "bg-primary/10 text-primary"
                    }`}>
                      <Icon aria-hidden="true" className="size-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-start justify-between gap-2">
                        <span className={`text-sm ${notification.read ? "font-medium text-foreground/85" : "font-semibold text-foreground"}`}>
                          {notification.title}
                        </span>
                        {!notification.read && (
                          <span aria-label="Unread" className="mt-1.5 size-2 shrink-0 rounded-full bg-primary" />
                        )}
                      </span>
                      <span className="mt-0.5 block text-xs leading-5 text-muted-foreground">
                        {notification.message}
                      </span>
                      <span className="mt-1 block text-[0.7rem] text-muted-foreground/80">
                        {formatWhen(notification.createdAt)}
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </details>
  );
}
