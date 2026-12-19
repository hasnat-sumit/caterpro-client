"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { AdminCancelBookingButton } from "@/components/dashboard/admin-cancel-booking-button";
import { apiErrorMessage, authenticatedApiFetch } from "@/lib/authenticated-api";
import { formatPrice, type CateringCategory, type CateringPackage } from "@/lib/catalog";

type AdminPackage = Omit<CateringPackage, "manager"> & { isPublished: boolean; managerId: string; manager: CateringPackage["manager"] };
type AdminBooking = {
  _id: string;
  customerName: string;
  customerEmail: string;
  managerId: string;
  packageId: string;
  package: { name: string; categoryName: string | null; pricePerPerson: number; minimumGuests: number; menuItems: { name: string; description: string; category: string; image?: string }[] };
  eventDate: string;
  eventLocation: string;
  guestCount: number;
  specialRequirements: string;
  pricePerPerson: number;
  totalAmount: number;
  status: string;
  paymentStatus: string;
};
type AdminManagerOption = { id: string; name: string; email: string };

const bookingStatuses = ["pending", "confirmed", "rejected", "preparation", "in_progress", "completed", "cancelled"];
const paymentStatuses = ["pending", "paid", "failed", "refunded"];

export function AdminPackages() {
  const [packages, setPackages] = useState<AdminPackage[]>([]);
  const [categories, setCategories] = useState<CateringCategory[]>([]);
  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [published, setPublished] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [editId, setEditId] = useState("");
  const [editDraft, setEditDraft] = useState({ name: "", description: "", pricePerPerson: "", images: "" });
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const response = await authenticatedApiFetch("/api/admin/categories");
        if (!response.ok) throw new Error(await apiErrorMessage(response, "Couldn’t load package categories."));
        const result = (await response.json()) as { categories: CateringCategory[] };
        if (active) setCategories(result.categories);
      } catch (loadError) {
        if (active) setError(loadError instanceof Error ? loadError.message : "Couldn’t load package categories.");
      }
    })();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(() => {
      void (async () => {
        setIsLoading(true);
        setError("");
        const params = new URLSearchParams();
        if (search.trim()) params.set("search", search.trim());
        if (categoryId) params.set("categoryId", categoryId);
        if (published) params.set("published", published);
        try {
          const response = await authenticatedApiFetch(`/api/admin/packages${params.size ? `?${params}` : ""}`);
          if (!response.ok) {
            setError(await apiErrorMessage(response, "Couldn’t load all packages."));
            return;
          }
          const result = (await response.json()) as { packages: AdminPackage[] };
          if (active) setPackages(result.packages);
        } catch (loadError) {
          if (active) setError(loadError instanceof Error ? loadError.message : "Couldn’t load all packages.");
        } finally {
          if (active) setIsLoading(false);
        }
      })();
    }, 200);
    return () => { active = false; window.clearTimeout(timer); };
  }, [categoryId, published, reloadKey, search]);

  function editPackage(item: AdminPackage) {
    setEditId(item._id);
    setEditDraft({ name: item.name, description: item.description, pricePerPerson: String(item.pricePerPerson), images: item.images.join("\n") });
    setError("");
  }

  async function savePackage(id: string) {
    const images = editDraft.images.split("\n").map((value) => value.trim()).filter(Boolean);
    setError("");
    setNotice("");
    setBusyId(id);
    try {
      const response = await authenticatedApiFetch(`/api/admin/packages/${encodeURIComponent(id)}`, {
        method: "PATCH",
        body: JSON.stringify({ name: editDraft.name, description: editDraft.description, pricePerPerson: Number(editDraft.pricePerPerson), images }),
      });
      if (!response.ok) {
        const message = await apiErrorMessage(response, "Couldn’t update this package.");
        setError(message);
        toast.error(message);
        return;
      }
      const result = (await response.json()) as { package: AdminPackage };
      setPackages((current) => current.map((item) => item._id === id ? result.package : item));
      setEditId("");
      setNotice("Package information updated.");
      toast.success("Package information updated.");
    } catch (saveError) {
      const message = saveError instanceof Error ? saveError.message : "Couldn’t update this package.";
      setError(message);
      toast.error(message);
    } finally {
      setBusyId("");
    }
  }

  async function togglePublished(item: AdminPackage) {
    setError("");
    setNotice("");
    setBusyId(item._id);
    try {
      const response = await authenticatedApiFetch(`/api/admin/packages/${encodeURIComponent(item._id)}`, { method: "PATCH", body: JSON.stringify({ isPublished: !item.isPublished }) });
      if (!response.ok) {
        const message = await apiErrorMessage(response, "Couldn’t update package visibility.");
        setError(message);
        toast.error(message);
        return;
      }
      setPackages((current) => current.map((entry) => entry._id === item._id ? { ...entry, isPublished: !item.isPublished } : entry));
      setNotice(`${item.name} is now ${item.isPublished ? "unpublished" : "published"}.`);
      toast.success(`${item.name} is now ${item.isPublished ? "unpublished" : "published"}.`);
    } catch (updateError) {
      const message = updateError instanceof Error ? updateError.message : "Couldn’t update package visibility.";
      setError(message);
      toast.error(message);
    } finally {
      setBusyId("");
    }
  }

  async function removePackage(item: AdminPackage) {
    if (!window.confirm(`Remove “${item.name}”? Packages with bookings will be unpublished and retained for the booking history.`)) return;
    setError("");
    setNotice("");
    setBusyId(item._id);
    try {
      const response = await authenticatedApiFetch(`/api/admin/packages/${encodeURIComponent(item._id)}`, { method: "DELETE" });
      if (!response.ok) {
        const message = await apiErrorMessage(response, "Couldn’t remove this package.");
        setError(message);
        toast.error(message);
        return;
      }
      const result = (await response.json()) as { archived: boolean };
      if (result.archived) {
        setPackages((current) => current.map((entry) => entry._id === item._id ? { ...entry, isPublished: false } : entry));
        setNotice("Package has bookings, so it was unpublished and retained for its booking history.");
        toast.success("Package unpublished and kept for booking history.");
      } else {
        setPackages((current) => current.filter((entry) => entry._id !== item._id));
        setNotice("Package removed.");
        toast.success("Package removed.");
      }
    } catch (deleteError) {
      const message = deleteError instanceof Error ? deleteError.message : "Couldn’t remove this package.";
      setError(message);
      toast.error(message);
    } finally {
      setBusyId("");
    }
  }

  return <div className="mt-8">
    <div className="grid gap-3 rounded-2xl border border-border bg-card p-4 sm:grid-cols-3">
      <label className="space-y-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Search packages<input className="min-h-10 w-full rounded-xl border border-input bg-background px-3 text-sm font-normal normal-case tracking-normal text-foreground" onChange={(event) => setSearch(event.target.value)} placeholder="Package name" value={search} /></label>
      <label className="space-y-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Category<select className="min-h-10 w-full rounded-xl border border-input bg-background px-3 text-sm font-normal normal-case tracking-normal text-foreground" onChange={(event) => setCategoryId(event.target.value)} value={categoryId}><option value="">All categories</option>{categories.map((category) => <option key={category._id} value={category._id}>{category.name}</option>)}</select></label>
      <label className="space-y-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Visibility<select className="min-h-10 w-full rounded-xl border border-input bg-background px-3 text-sm font-normal normal-case tracking-normal text-foreground" onChange={(event) => setPublished(event.target.value)} value={published}><option value="">All packages</option><option value="true">Published</option><option value="false">Unpublished</option></select></label>
    </div>
    {error && <p className="mt-4 rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive" role="alert">{error}</p>}
    {notice && <p className="mt-4 rounded-xl border border-emerald-700/20 bg-emerald-700/5 px-4 py-3 text-sm text-emerald-800" role="status">{notice}</p>}
    <div className="mt-4 flex items-center justify-between text-sm text-muted-foreground"><span>{packages.length} package{packages.length === 1 ? "" : "s"} (up to 100 shown)</span><button className="rounded-full border border-border px-3 py-2 font-semibold hover:bg-muted" onClick={() => setReloadKey((key) => key + 1)} type="button">Refresh</button></div>
    {isLoading && <div aria-busy="true" className="mt-4 space-y-3">{[1, 2, 3].map((item) => <div className="h-44 animate-pulse rounded-2xl bg-muted" key={item} />)}<span className="sr-only">Loading packages…</span></div>}
    <div className="mt-4 space-y-4">
      {!isLoading && packages.map((item) => <article className="rounded-[1.5rem] border border-border bg-card p-5 shadow-sm" key={item._id}>
        <div className="flex flex-col gap-4 sm:flex-row">
          {item.images[0] ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img alt="" className="h-32 w-full rounded-2xl object-cover sm:w-40" src={item.images[0]} />
          ) : <div aria-hidden="true" className="h-32 w-full rounded-2xl bg-muted sm:w-40" />}
          <div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><span className={`rounded-full px-3 py-1 text-xs font-semibold ${item.isPublished ? "bg-emerald-100 text-emerald-800" : "bg-muted text-muted-foreground"}`}>{item.isPublished ? "Published" : "Unpublished"}</span><span className="text-xs font-semibold uppercase tracking-wide text-primary">{item.category?.name ?? "Uncategorized"}</span></div><h2 className="display-heading mt-2 text-2xl">{item.name}</h2><p className="mt-1 text-sm text-muted-foreground">{item.manager?.name || "Unknown manager"} · {item.managerId}</p><p className="mt-2 text-sm leading-6 text-muted-foreground">{item.description}</p><p className="mt-2 font-semibold text-primary">{formatPrice(item.pricePerPerson)} <span className="font-normal text-muted-foreground">per person · minimum {item.minimumGuests} guests</span></p></div>
        </div>
        <details className="mt-4 rounded-xl bg-muted/45 p-4"><summary className="cursor-pointer text-sm font-semibold">Package contents ({item.menuItems.length} menu items)</summary><ul className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">{item.menuItems.map((menuItem, index) => <li className="rounded-lg bg-background p-3" key={`${menuItem.name}-${index}`}><p className="text-xs font-semibold uppercase text-primary">{menuItem.category}</p><p className="mt-1 text-sm font-semibold">{menuItem.name}</p><p className="mt-1 text-xs leading-5 text-muted-foreground">{menuItem.description}</p></li>)}</ul><p className="mt-3 whitespace-pre-line text-sm text-muted-foreground">{item.additionalInfo}</p></details>
        {editId === item._id && <div className="mt-4 grid gap-3 rounded-xl border border-border p-4 sm:grid-cols-2"><label className="space-y-1 text-sm font-medium">Name<input className="min-h-10 w-full rounded-lg border border-input bg-background px-3 font-normal" maxLength={100} minLength={3} onChange={(event) => setEditDraft((current) => ({ ...current, name: event.target.value }))} value={editDraft.name} /></label><label className="space-y-1 text-sm font-medium">Price per person<input className="min-h-10 w-full rounded-lg border border-input bg-background px-3 font-normal" max={10000000} min={1} onChange={(event) => setEditDraft((current) => ({ ...current, pricePerPerson: event.target.value }))} type="number" value={editDraft.pricePerPerson} /></label><label className="space-y-1 text-sm font-medium sm:col-span-2">Description<textarea className="min-h-24 w-full rounded-lg border border-input bg-background px-3 py-2 font-normal" maxLength={3000} minLength={10} onChange={(event) => setEditDraft((current) => ({ ...current, description: event.target.value }))} value={editDraft.description} /></label><label className="space-y-1 text-sm font-medium sm:col-span-2">Images (one URL per line)<textarea className="min-h-20 w-full rounded-lg border border-input bg-background px-3 py-2 font-normal" onChange={(event) => setEditDraft((current) => ({ ...current, images: event.target.value }))} value={editDraft.images} /></label><div className="flex justify-end gap-2 sm:col-span-2"><button className="rounded-full border border-border px-4 py-2 text-sm font-semibold" onClick={() => setEditId("")} type="button">Cancel</button><button className="rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-50" disabled={busyId === item._id} onClick={() => void savePackage(item._id)} type="button">Save changes</button></div></div>}
        <div className="mt-4 flex flex-wrap justify-end gap-2 border-t border-border pt-4"><button className="rounded-full px-3 py-2 text-sm font-semibold text-destructive hover:bg-destructive/5 disabled:opacity-50" disabled={busyId === item._id} onClick={() => void removePackage(item)} type="button">Remove / archive</button><button className="rounded-full px-3 py-2 text-sm font-semibold hover:bg-muted" onClick={() => editId === item._id ? setEditId("") : editPackage(item)} type="button">{editId === item._id ? "Close editor" : "Edit information"}</button><button className="rounded-full border border-border px-4 py-2 text-sm font-semibold disabled:opacity-50" disabled={busyId === item._id} onClick={() => void togglePublished(item)} type="button">{item.isPublished ? "Unpublish" : "Publish"}</button></div>
      </article>)}
    </div>
    {!isLoading && !packages.length && <div className="mt-5 rounded-[1.5rem] border border-dashed border-border bg-card/60 px-6 py-14 text-center"><h2 className="display-heading text-3xl">No packages found.</h2><p className="mt-3 text-sm text-muted-foreground">Change your filters or wait for managers to publish catering packages.</p></div>}
  </div>;
}

export function AdminBookings() {
  const [bookings, setBookings] = useState<AdminBooking[]>([]);
  const [managers, setManagers] = useState<AdminManagerOption[]>([]);
  const [search, setSearch] = useState("");
  const [managerId, setManagerId] = useState("");
  const [status, setStatus] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const response = await authenticatedApiFetch("/api/admin/managers");
        if (!response.ok) return;
        const result = (await response.json()) as { managers: AdminManagerOption[] };
        if (active) setManagers(result.managers);
      } catch { /* Manager filtering remains optional if this request fails. */ }
    })();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(() => {
      void (async () => {
        const params = new URLSearchParams();
        if (search.trim()) params.set("search", search.trim());
        if (managerId) params.set("managerId", managerId);
        if (status) params.set("status", status);
        if (paymentStatus) params.set("paymentStatus", paymentStatus);
        if (eventDate) params.set("eventDate", eventDate);
        setIsLoading(true);
        setError("");
        try {
          const response = await authenticatedApiFetch(`/api/admin/bookings${params.size ? `?${params}` : ""}`);
          if (!response.ok) {
            setError(await apiErrorMessage(response, "Couldn’t load bookings."));
            return;
          }
          const result = (await response.json()) as { bookings: AdminBooking[] };
          if (active) setBookings(result.bookings);
        } catch (loadError) {
          if (active) setError(loadError instanceof Error ? loadError.message : "Couldn’t load bookings.");
        } finally {
          if (active) setIsLoading(false);
        }
      })();
    }, 200);
    return () => { active = false; window.clearTimeout(timer); };
  }, [eventDate, managerId, paymentStatus, search, status]);

  return <div className="mt-8">
    <div className="grid gap-3 rounded-2xl border border-border bg-card p-4 sm:grid-cols-2 xl:grid-cols-5">
      <label className="space-y-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Customer<input className="min-h-10 w-full rounded-xl border border-input bg-background px-3 text-sm font-normal normal-case tracking-normal text-foreground" onChange={(event) => setSearch(event.target.value)} placeholder="Search customer" value={search} /></label>
      <label className="space-y-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Manager<select className="min-h-10 w-full rounded-xl border border-input bg-background px-3 text-sm font-normal normal-case tracking-normal text-foreground" onChange={(event) => setManagerId(event.target.value)} value={managerId}><option value="">All managers</option>{managers.map((manager) => <option key={manager.id} value={manager.id}>{manager.name || manager.email}</option>)}</select></label>
      <label className="space-y-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Booking status<select className="min-h-10 w-full rounded-xl border border-input bg-background px-3 text-sm font-normal normal-case tracking-normal text-foreground" onChange={(event) => setStatus(event.target.value)} value={status}><option value="">All statuses</option>{bookingStatuses.map((value) => <option key={value} value={value}>{value.replaceAll("_", " ")}</option>)}</select></label>
      <label className="space-y-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Payment status<select className="min-h-10 w-full rounded-xl border border-input bg-background px-3 text-sm font-normal normal-case tracking-normal text-foreground" onChange={(event) => setPaymentStatus(event.target.value)} value={paymentStatus}><option value="">All payments</option>{paymentStatuses.map((value) => <option key={value} value={value}>{value}</option>)}</select></label>
      <label className="space-y-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Event date<input className="min-h-10 w-full rounded-xl border border-input bg-background px-3 text-sm font-normal normal-case tracking-normal text-foreground" onChange={(event) => setEventDate(event.target.value)} type="date" value={eventDate} /></label>
    </div>
    {error && <p className="mt-4 rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive" role="alert">{error}</p>}
    <p className="mt-4 text-sm text-muted-foreground">{bookings.length} bookings shown (up to 200)</p>
    {isLoading ? <div aria-busy="true" className="mt-4 space-y-3">{[1, 2, 3].map((item) => <div className="h-32 animate-pulse rounded-2xl bg-muted" key={item} />)}<span className="sr-only">Loading bookings…</span></div> : bookings.length ? <div className="mt-4 space-y-3">{bookings.map((booking) => <article className="rounded-2xl border border-border bg-card p-5 shadow-sm" key={booking._id}><div className="flex flex-wrap items-start justify-between gap-4"><div><p className="text-xs font-semibold uppercase tracking-wide text-primary">{booking.package.categoryName || "Catering"}</p><h2 className="display-heading mt-1 text-2xl">{booking.package.name}</h2><p className="mt-1 text-sm text-muted-foreground">{booking.customerName} · {booking.customerEmail}</p><p className="mt-1 text-sm text-muted-foreground">{booking.eventDate} · {booking.eventLocation} · {booking.guestCount} guests</p></div><div className="text-right"><p className="display-heading text-2xl text-primary">{formatPrice(booking.totalAmount)}</p><p className="mt-1 text-xs capitalize text-muted-foreground">{booking.status.replaceAll("_", " ")} · payment {booking.paymentStatus}</p></div></div><details className="mt-4 rounded-xl bg-muted/45 p-4"><summary className="cursor-pointer text-sm font-semibold">Full booking details</summary><p className="mt-3 text-sm text-muted-foreground">Manager: {managers.find((manager) => manager.id === booking.managerId)?.name || booking.managerId}</p><p className="mt-2 text-sm text-muted-foreground">{booking.pricePerPerson} BDT per person · {booking.package.menuItems.length} included menu items</p><ul className="mt-2 grid gap-2 sm:grid-cols-2">{booking.package.menuItems.map((item, index) => <li className="rounded-lg bg-background p-3" key={`${item.name}-${index}`}><p className="text-xs font-semibold uppercase text-primary">{item.category}</p><p className="mt-1 text-sm font-semibold">{item.name}</p><p className="mt-1 text-xs text-muted-foreground">{item.description}</p></li>)}</ul><p className="mt-3 whitespace-pre-line text-sm text-muted-foreground">Customer notes: {booking.specialRequirements || "None"}</p></details><AdminCancelBookingButton bookingId={booking._id} onCancelled={(cancelledId) => setBookings((current) => current.map((entry) => entry._id === cancelledId ? { ...entry, status: "cancelled" } : entry))} status={booking.status} /></article>)}</div> : <p className="mt-4 rounded-2xl border border-dashed border-border p-6 text-sm text-muted-foreground">No bookings match these filters.</p>}
  </div>;
}
