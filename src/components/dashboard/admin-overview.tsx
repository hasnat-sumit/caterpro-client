"use client";

import { useEffect, useState } from "react";
import { CalendarCheck, ClipboardList, Package, RefreshCw, Users, Wallet } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { apiErrorMessage, authenticatedApiFetch } from "@/lib/authenticated-api";
import { formatPrice } from "@/lib/catalog";

type AdminStats = {
  totalRegisteredCustomers: number;
  totalCateringManagers: number;
  totalCateringPackages: number;
  totalBookings: number;
  totalCompletedEvents: number;
  totalRevenueReceived: number;
};

type SummaryResponse = { stats: AdminStats };

const emptyStats: AdminStats = {
  totalRegisteredCustomers: 0,
  totalCateringManagers: 0,
  totalCateringPackages: 0,
  totalBookings: 0,
  totalCompletedEvents: 0,
  totalRevenueReceived: 0,
};

export function AdminOverview() {
  const { data: session, isPending } = authClient.useSession();
  const [stats, setStats] = useState<AdminStats>(emptyStats);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (isPending || !session) return;
    let active = true;
    setIsLoading(true);
    setError("");
    void (async () => {
      try {
        const response = await authenticatedApiFetch("/api/admin/dashboard/summary");
        if (!response.ok) {
          setError(await apiErrorMessage(response, "Couldn’t load platform statistics."));
          return;
        }
        const result = (await response.json()) as SummaryResponse;
        if (active) setStats(result.stats);
      } catch (loadError) {
        if (active) setError(loadError instanceof Error ? loadError.message : "Couldn’t load platform statistics.");
      } finally {
        if (active) setIsLoading(false);
      }
    })();
    return () => { active = false; };
  }, [isPending, reloadKey, session]);

  const cards = [
    { label: "Registered customers", value: stats.totalRegisteredCustomers, detail: "Customer accounts", icon: Users },
    { label: "Catering managers", value: stats.totalCateringManagers, detail: "Authorized business accounts", icon: Users },
    { label: "Catering packages", value: stats.totalCateringPackages, detail: "Across all managers", icon: Package },
    { label: "Bookings", value: stats.totalBookings, detail: "All customer requests", icon: ClipboardList },
    { label: "Completed events", value: stats.totalCompletedEvents, detail: "Successfully delivered", icon: CalendarCheck },
    { label: "Revenue received", value: formatPrice(stats.totalRevenueReceived), detail: "Verified paid bookings", icon: Wallet },
  ];

  return (
    <div>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.17em] text-primary">Platform administration</p>
          <h1 className="display-heading mt-2 text-4xl sm:text-5xl">Overview</h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-muted-foreground">Monitor CaterPro accounts, catering activity, completed events, and verified revenue.</p>
        </div>
        <button className="inline-flex min-h-10 items-center gap-2 self-start rounded-full border border-border bg-card px-4 text-sm font-semibold transition hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring sm:self-auto" onClick={() => setReloadKey((key) => key + 1)} type="button"><RefreshCw aria-hidden="true" className="size-4" /> Refresh</button>
      </div>

      {error && <p className="mt-6 rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive" role="alert">{error}</p>}

      {isLoading ? (
        <div aria-busy="true" className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((item) => <div className="h-36 animate-pulse rounded-2xl bg-muted" key={item} />)}
          <span className="sr-only">Loading platform statistics…</span>
        </div>
      ) : (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {cards.map(({ label, value, detail, icon: Icon }) => (
            <article className="rounded-2xl border border-border bg-card p-5 shadow-sm" key={label}>
              <div className="flex items-start justify-between gap-3">
                <p className="text-sm font-medium text-muted-foreground">{label}</p>
                <span className="grid size-9 place-items-center rounded-xl bg-secondary text-primary"><Icon aria-hidden="true" className="size-4" /></span>
              </div>
              <p className="display-heading mt-4 text-3xl text-foreground">{value}</p>
              <p className="mt-1 text-xs text-muted-foreground">{detail}</p>
            </article>
          ))}
        </div>
      )}

      <section className="mt-10 rounded-[1.5rem] border border-border bg-card p-6 sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-wide text-primary">Revenue reporting</p>
        <h2 className="display-heading mt-2 text-3xl">Count verified payments as revenue.</h2>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">The revenue total includes booking amounts only after the booking is marked paid. Pending, failed, and refunded payment states are not counted as received revenue.</p>
      </section>
    </div>
  );
}
