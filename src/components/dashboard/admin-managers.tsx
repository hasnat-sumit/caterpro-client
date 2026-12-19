"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, RefreshCw, Search, Shield, UserRoundCheck, UserRoundX, Users } from "lucide-react";
import { toast } from "sonner";
import { apiErrorMessage, authenticatedApiFetch } from "@/lib/authenticated-api";
import { formatPrice, type CateringPackage } from "@/lib/catalog";

type AdminManager = {
  id: string;
  name: string;
  email: string;
  image: string | null;
  createdAt: string | null;
  isActive: boolean;
  packageCount: number;
  bookingCount: number;
};
type ManagerListResponse = { managers: AdminManager[] };

function formatDate(value: string | null) {
  if (!value) return "Date unavailable";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Date unavailable" : new Intl.DateTimeFormat("en-BD", { dateStyle: "medium" }).format(date);
}

export function AdminManagers() {
  const [managers, setManagers] = useState<AdminManager[]>([]);
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const loadManagers = useCallback(async () => {
    setIsLoading(true);
    setError("");
    try {
      const response = await authenticatedApiFetch("/api/admin/managers");
      if (!response.ok) {
        setError(await apiErrorMessage(response, "Couldn’t load catering managers."));
        return;
      }
      const result = (await response.json()) as ManagerListResponse;
      setManagers(result.managers);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Couldn’t load catering managers.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { void loadManagers(); }, [loadManagers, reloadKey]);

  async function updateStatus(manager: AdminManager) {
    const isActive = !manager.isActive;
    if (isActive && !window.confirm(`Reactivate ${manager.name || manager.email}'s account?`)) return;
    if (!isActive && !window.confirm(`Deactivate ${manager.name || manager.email}? This ends existing sessions and blocks future sign in and API access.`)) return;
    setError("");
    setNotice("");
    setBusyId(manager.id);
    try {
      const response = await authenticatedApiFetch(`/api/admin/managers/${encodeURIComponent(manager.id)}/status`, {
        method: "PATCH",
        body: JSON.stringify({ isActive }),
      });
      if (!response.ok) {
        const message = await apiErrorMessage(response, "Couldn’t update this manager account.");
        setError(message);
        toast.error(message);
        return;
      }
      setManagers((current) => current.map((item) => item.id === manager.id ? { ...item, isActive } : item));
      setNotice(`${manager.name || manager.email} is now ${isActive ? "active" : "inactive"}.`);
      toast.success(`${manager.name || manager.email} is now ${isActive ? "active" : "inactive"}.`);
    } catch (updateError) {
      const message = updateError instanceof Error ? updateError.message : "Couldn’t update this manager account.";
      setError(message);
      toast.error(message);
    } finally {
      setBusyId("");
    }
  }

  const filteredManagers = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return managers;
    return managers.filter((manager) => `${manager.name} ${manager.email}`.toLowerCase().includes(query));
  }, [managers, search]);

  return (
    <div className="mt-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">{managers.length} catering manager{managers.length === 1 ? "" : "s"} registered</p>
        <button className="inline-flex min-h-10 items-center gap-2 rounded-full border border-border bg-card px-4 text-sm font-semibold hover:bg-muted" onClick={() => setReloadKey((key) => key + 1)} type="button"><RefreshCw aria-hidden="true" className="size-4" /> Refresh</button>
      </div>
      <label className="mt-5 flex min-h-11 max-w-lg items-center gap-3 rounded-xl border border-input bg-card px-3 text-muted-foreground focus-within:ring-2 focus-within:ring-ring">
        <Search aria-hidden="true" className="size-4 shrink-0" />
        <span className="sr-only">Search managers by name or email</span>
        <input className="w-full bg-transparent text-sm text-foreground outline-none" onChange={(event) => setSearch(event.target.value)} placeholder="Search name or email" value={search} />
      </label>
      {error && <p className="mt-4 rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive" role="alert">{error}</p>}
      {notice && <p className="mt-4 rounded-xl border border-emerald-700/20 bg-emerald-700/5 px-4 py-3 text-sm text-emerald-800" role="status">{notice}</p>}

      {isLoading ? (
        <div aria-busy="true" className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{[1, 2, 3].map((item) => <div className="h-60 animate-pulse rounded-3xl bg-muted" key={item} />)}<span className="sr-only">Loading catering managers…</span></div>
      ) : filteredManagers.length ? (
        <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filteredManagers.map((manager) => (
            <article className="rounded-[1.5rem] border border-border bg-card p-5 shadow-sm" key={manager.id}>
              <div className="flex items-start gap-3">
                {manager.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img alt="" className="size-12 rounded-2xl object-cover" src={manager.image} />
                ) : <span aria-hidden="true" className="grid size-12 shrink-0 place-items-center rounded-2xl bg-secondary text-primary"><Users className="size-5" /></span>}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="truncate font-semibold">{manager.name || "Catering manager"}</h2>
                    <span className={`rounded-full px-2.5 py-1 text-[0.7rem] font-semibold ${manager.isActive ? "bg-emerald-100 text-emerald-800" : "bg-muted text-muted-foreground"}`}>{manager.isActive ? "Active" : "Inactive"}</span>
                  </div>
                  <p className="mt-1 truncate text-sm text-muted-foreground">{manager.email}</p>
                </div>
              </div>
              <dl className="mt-5 grid grid-cols-2 gap-3 rounded-xl bg-muted/45 p-3">
                <div><dt className="text-xs text-muted-foreground">Packages</dt><dd className="mt-1 font-semibold">{manager.packageCount}</dd></div>
                <div><dt className="text-xs text-muted-foreground">Bookings</dt><dd className="mt-1 font-semibold">{manager.bookingCount}</dd></div>
                <div className="col-span-2"><dt className="text-xs text-muted-foreground">Member since</dt><dd className="mt-1 text-sm font-medium">{formatDate(manager.createdAt)}</dd></div>
              </dl>
              <div className="mt-4 flex flex-wrap justify-between gap-2">
                <button className={`inline-flex min-h-9 items-center gap-2 rounded-full px-3 text-sm font-semibold disabled:opacity-50 ${manager.isActive ? "text-destructive hover:bg-destructive/5" : "text-emerald-800 hover:bg-emerald-50"}`} disabled={busyId === manager.id} onClick={() => void updateStatus(manager)} type="button">
                  {manager.isActive ? <><UserRoundX aria-hidden="true" className="size-4" /> Deactivate</> : <><UserRoundCheck aria-hidden="true" className="size-4" /> Activate</>}
                </button>
                <Link className="inline-flex min-h-9 items-center gap-2 rounded-full border border-border px-3 text-sm font-semibold hover:bg-muted" href={`/dashboard/admin/managers/${encodeURIComponent(manager.id)}`}>
                  Details <ArrowUpRight aria-hidden="true" className="size-4" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="mt-5 rounded-[1.5rem] border border-dashed border-border bg-card/60 px-6 py-14 text-center">
          <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-secondary text-primary"><Shield aria-hidden="true" className="size-5" /></span>
          <h2 className="display-heading mt-4 text-3xl">{search ? "No managers match your search." : "No catering managers yet."}</h2>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">{search ? "Try another name or email." : "Customer accounts can be authorized as catering managers from the customer directory."}</p>
        </div>
      )}
    </div>
  );
}

type ManagerPackage = CateringPackage & { isPublished: boolean };
type ManagerBooking = {
  _id: string;
  customerName: string;
  package: { name: string };
  eventDate: string;
  guestCount: number;
  totalAmount: number;
  status: string;
  paymentStatus: string;
};
type ManagerDetailsResponse = {
  manager: Omit<AdminManager, "packageCount" | "bookingCount"> & { banReason: string | null };
  packages: ManagerPackage[];
  bookings: ManagerBooking[];
};

export function AdminManagerDetails({ managerId }: { managerId: string }) {
  const [details, setDetails] = useState<ManagerDetailsResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;
    void (async () => {
      setIsLoading(true);
      setError("");
      try {
        const response = await authenticatedApiFetch(`/api/admin/managers/${encodeURIComponent(managerId)}`);
        if (!response.ok) {
          setError(await apiErrorMessage(response, "Couldn’t load manager details."));
          return;
        }
        const result = (await response.json()) as ManagerDetailsResponse;
        if (active) setDetails(result);
      } catch (loadError) {
        if (active) setError(loadError instanceof Error ? loadError.message : "Couldn’t load manager details.");
      } finally {
        if (active) setIsLoading(false);
      }
    })();
    return () => { active = false; };
  }, [managerId]);

  async function updateStatus() {
    if (!details) return;
    const isActive = !details.manager.isActive;
    if (!window.confirm(`${isActive ? "Reactivate" : "Deactivate"} ${details.manager.name || details.manager.email}?`)) return;
    setError("");
    setNotice("");
    setIsUpdating(true);
    try {
      const response = await authenticatedApiFetch(`/api/admin/managers/${encodeURIComponent(managerId)}/status`, {
        method: "PATCH",
        body: JSON.stringify({ isActive }),
      });
      if (!response.ok) {
        const message = await apiErrorMessage(response, "Couldn’t update this manager account.");
        setError(message);
        toast.error(message);
        return;
      }
      setDetails((current) => current ? { ...current, manager: { ...current.manager, isActive, banReason: isActive ? null : "Account deactivated by a platform administrator" } } : current);
      setNotice(`Manager account ${isActive ? "activated" : "deactivated"}.`);
      toast.success(`Manager account ${isActive ? "activated" : "deactivated"}.`);
    } catch (updateError) {
      const message = updateError instanceof Error ? updateError.message : "Couldn’t update this manager account.";
      setError(message);
      toast.error(message);
    } finally {
      setIsUpdating(false);
    }
  }

  if (isLoading) return <div aria-busy="true" className="mt-8 space-y-4"><div className="h-44 animate-pulse rounded-3xl bg-muted" /><div className="h-64 animate-pulse rounded-3xl bg-muted" /><span className="sr-only">Loading manager details…</span></div>;

  if (!details) return <div className="mt-8"><Link className="text-sm font-semibold text-primary hover:underline" href="/dashboard/admin/managers">Back to managers</Link>{error && <p className="mt-4 rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive" role="alert">{error}</p>}</div>;

  const { manager, packages, bookings } = details;
  return (
    <div className="mt-8">
      <Link className="text-sm font-semibold text-muted-foreground hover:text-foreground" href="/dashboard/admin/managers">← All managers</Link>
      {error && <p className="mt-4 rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive" role="alert">{error}</p>}
      {notice && <p className="mt-4 rounded-xl border border-emerald-700/20 bg-emerald-700/5 px-4 py-3 text-sm text-emerald-800" role="status">{notice}</p>}
      <section className="mt-4 flex flex-col gap-5 rounded-[1.5rem] border border-border bg-card p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-7">
        <div className="flex items-center gap-4">
          {manager.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img alt="" className="size-16 rounded-2xl object-cover" src={manager.image} />
          ) : <span aria-hidden="true" className="grid size-16 place-items-center rounded-2xl bg-secondary text-primary"><Users className="size-7" /></span>}
          <div>
            <div className="flex flex-wrap items-center gap-2"><h2 className="display-heading text-2xl sm:text-3xl">{manager.name || "Catering manager"}</h2><span className={`rounded-full px-3 py-1 text-xs font-semibold ${manager.isActive ? "bg-emerald-100 text-emerald-800" : "bg-muted text-muted-foreground"}`}>{manager.isActive ? "Active" : "Inactive"}</span></div>
            <p className="mt-1 text-sm text-muted-foreground">{manager.email}</p>
            <p className="mt-1 text-xs text-muted-foreground">Member since {formatDate(manager.createdAt)}</p>
          </div>
        </div>
        <button className={`min-h-10 rounded-full px-4 text-sm font-semibold disabled:opacity-50 ${manager.isActive ? "border border-destructive/25 text-destructive hover:bg-destructive/5" : "bg-emerald-700 text-white hover:bg-emerald-800"}`} disabled={isUpdating} onClick={() => void updateStatus()} type="button">{isUpdating ? "Updating…" : manager.isActive ? "Deactivate account" : "Activate account"}</button>
      </section>

      <div className="mt-8 grid gap-8 xl:grid-cols-2">
        <section>
          <div className="flex items-end justify-between gap-3"><div><p className="text-xs font-semibold uppercase tracking-wide text-primary">Manager catalog</p><h2 className="display-heading mt-1 text-3xl">Packages <span className="text-muted-foreground">({packages.length})</span></h2></div></div>
          {packages.length ? <div className="mt-4 space-y-3">{packages.map((item) => <article className="rounded-2xl border border-border bg-card p-4" key={item._id}><div className="flex items-start justify-between gap-3"><div><h3 className="font-semibold">{item.name}</h3><p className="mt-1 text-sm text-muted-foreground">{item.category?.name ?? "Uncategorized"} · {formatPrice(item.pricePerPerson)} per person</p></div><span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${item.isPublished ? "bg-emerald-100 text-emerald-800" : "bg-muted text-muted-foreground"}`}>{item.isPublished ? "Published" : "Unpublished"}</span></div><details className="mt-3 rounded-xl bg-muted/45 p-3"><summary className="cursor-pointer text-sm font-semibold">Included menu ({item.menuItems.length})</summary><ul className="mt-2 grid gap-2 sm:grid-cols-2">{item.menuItems.map((menuItem, index) => <li className="rounded-lg bg-background p-3" key={`${menuItem.name}-${index}`}><p className="text-xs font-semibold uppercase text-primary">{menuItem.category}</p><p className="mt-1 text-sm font-semibold">{menuItem.name}</p><p className="mt-1 text-xs text-muted-foreground">{menuItem.description}</p></li>)}</ul></details></article>)}</div> : <p className="mt-4 rounded-2xl border border-dashed border-border p-6 text-sm text-muted-foreground">This manager has not created any packages.</p>}
        </section>

        <section>
          <p className="text-xs font-semibold uppercase tracking-wide text-primary">Customer activity</p><h2 className="display-heading mt-1 text-3xl">Bookings <span className="text-muted-foreground">({bookings.length})</span></h2>
          {bookings.length ? <div className="mt-4 space-y-3">{bookings.map((booking) => <article className="rounded-2xl border border-border bg-card p-4" key={booking._id}><div className="flex flex-wrap items-start justify-between gap-3"><div><h3 className="font-semibold">{booking.package.name}</h3><p className="mt-1 text-sm text-muted-foreground">{booking.customerName} · {booking.eventDate}</p><p className="mt-1 text-xs text-muted-foreground">{booking.guestCount} guests</p></div><div className="text-right"><p className="font-semibold text-primary">{formatPrice(booking.totalAmount)}</p><p className="mt-1 text-xs capitalize text-muted-foreground">{booking.status.replaceAll("_", " ")} · payment {booking.paymentStatus}</p></div></div></article>)}</div> : <p className="mt-4 rounded-2xl border border-dashed border-border p-6 text-sm text-muted-foreground">This manager has no bookings.</p>}
        </section>
      </div>
    </div>
  );
}
