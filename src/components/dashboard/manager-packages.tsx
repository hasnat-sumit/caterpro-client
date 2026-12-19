"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowLeft, ImagePlus, Plus, RefreshCw, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { apiErrorMessage, authenticatedApiFetch } from "@/lib/authenticated-api";
import { formatPrice, type CateringCategory, type CateringPackage, type PackageMenuItem } from "@/lib/catalog";

type ManagerPackage = CateringPackage & { isPublished: boolean };
type CategoryResponse = { categories: CateringCategory[] };
type PackageListResponse = { packages: ManagerPackage[] };
type PackageResponse = { package: ManagerPackage };
type MenuCategory = PackageMenuItem["category"];

const menuCategories: MenuCategory[] = ["Appetizer", "Main Course", "Dessert", "Beverage"];

type PackageDraft = {
  name: string;
  description: string;
  categoryId: string;
  images: string;
  pricePerPerson: string;
  minimumGuests: string;
  menuItems: PackageMenuItem[];
  additionalInfo: string;
  isPublished: boolean;
};

const emptyDraft: PackageDraft = {
  name: "",
  description: "",
  categoryId: "",
  images: "",
  pricePerPerson: "",
  minimumGuests: "",
  menuItems: [{ name: "", description: "", category: "Main Course" }],
  additionalInfo: "",
  isPublished: true,
};

function draftFromPackage(item: ManagerPackage): PackageDraft {
  return {
    name: item.name,
    description: item.description,
    categoryId: item.categoryId,
    images: item.images.join("\n"),
    pricePerPerson: String(item.pricePerPerson),
    minimumGuests: String(item.minimumGuests),
    menuItems: item.menuItems.map((menuItem) => ({ ...menuItem })),
    additionalInfo: item.additionalInfo ?? "",
    isPublished: item.isPublished,
  };
}

function statusLabel(isPublished: boolean) {
  return isPublished ? "Published" : "Unpublished";
}

export function ManagerPackages() {
  const [packages, setPackages] = useState<ManagerPackage[]>([]);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const loadPackages = useCallback(async () => {
    setIsLoading(true);
    setError("");
    try {
      const response = await authenticatedApiFetch("/api/manager/packages");
      if (!response.ok) {
        setError(await apiErrorMessage(response, "Couldn’t load your packages."));
        return;
      }
      const result = (await response.json()) as PackageListResponse;
      setPackages(result.packages);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Couldn’t load your packages.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { void loadPackages(); }, [loadPackages, reloadKey]);

  async function deletePackage(item: ManagerPackage) {
    if (!window.confirm(`Remove “${item.name}”? Packages with bookings will be unpublished and kept for booking records.`)) return;
    setBusyId(item._id);
    setError("");
    setNotice("");
    try {
      const response = await authenticatedApiFetch(`/api/manager/packages/${encodeURIComponent(item._id)}`, { method: "DELETE" });
      if (!response.ok) {
        const message = await apiErrorMessage(response, "Couldn’t remove this package.");
        setError(message);
        toast.error(message);
        return;
      }
      const result = (await response.json()) as { archived: boolean };
      if (result.archived) {
        setPackages((current) => current.map((packageItem) => packageItem._id === item._id
          ? { ...packageItem, isPublished: false }
          : packageItem));
        setNotice("This package has bookings, so it was unpublished and kept for its booking records.");
        toast.success("Package unpublished because it has existing bookings.");
      } else {
        setPackages((current) => current.filter((packageItem) => packageItem._id !== item._id));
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

  if (isLoading) return <div aria-busy="true" className="mt-8 space-y-4"><div className="h-40 animate-pulse rounded-3xl bg-muted" /><div className="h-56 animate-pulse rounded-3xl bg-muted" /><span className="sr-only">Loading catering packages…</span></div>;

  return (
    <div className="mt-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">Manage your menu, pricing, and customer visibility.</p>
        <div className="flex gap-2">
          <button className="inline-flex min-h-10 items-center gap-2 rounded-full border border-border bg-card px-4 text-sm font-semibold hover:bg-muted" onClick={() => setReloadKey((key) => key + 1)} type="button"><RefreshCw aria-hidden="true" className="size-4" /> Refresh</button>
          <Link className="inline-flex min-h-10 items-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90" href="/dashboard/manager/packages/new"><Plus aria-hidden="true" className="size-4" /> New package</Link>
        </div>
      </div>
      {error && <p className="mt-4 rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive" role="alert">{error}</p>}
      {notice && <p className="mt-4 rounded-xl border border-emerald-700/20 bg-emerald-700/5 px-4 py-3 text-sm text-emerald-800" role="status">{notice}</p>}
      {packages.length ? (
        <div className="mt-5 grid gap-4 xl:grid-cols-2">
          {packages.map((item) => (
            <article className="overflow-hidden rounded-[1.5rem] border border-border bg-card shadow-sm" key={item._id}>
              <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-start sm:justify-between sm:p-6">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${item.isPublished ? "bg-emerald-100 text-emerald-800" : "bg-muted text-muted-foreground"}`}>{statusLabel(item.isPublished)}</span>
                    {item.category?.name && <span className="text-xs font-semibold uppercase tracking-wide text-primary">{item.category.name}</span>}
                  </div>
                  <h2 className="display-heading mt-3 text-2xl">{item.name}</h2>
                  <p className="mt-2 line-clamp-3 text-sm leading-6 text-muted-foreground">{item.description}</p>
                  <p className="mt-3 text-sm font-semibold text-primary">{formatPrice(item.pricePerPerson)} <span className="font-normal text-muted-foreground">per person · minimum {item.minimumGuests} guests</span></p>
                  <p className="mt-2 text-xs text-muted-foreground">{item.menuItems.length} menu item{item.menuItems.length === 1 ? "" : "s"} · {item.images.length} photo{item.images.length === 1 ? "" : "s"}</p>
                </div>
                {item.images[0] ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img alt="" className="h-32 w-full rounded-2xl object-cover sm:w-36" src={item.images[0]} />
                ) : <div aria-hidden="true" className="grid h-32 w-full shrink-0 place-items-center rounded-2xl bg-muted text-muted-foreground sm:w-36"><ImagePlus className="size-6" /></div>}
              </div>
              <details className="border-t border-border px-5 py-3 sm:px-6">
                <summary className="cursor-pointer text-sm font-semibold">View menu</summary>
                <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                  {item.menuItems.map((menuItem, index) => <li className="rounded-xl bg-muted/50 p-3" key={`${menuItem.name}-${index}`}><p className="text-[0.7rem] font-semibold uppercase tracking-wide text-primary">{menuItem.category}</p><p className="mt-1 text-sm font-semibold">{menuItem.name}</p><p className="mt-1 text-xs leading-5 text-muted-foreground">{menuItem.description}</p></li>)}
                </ul>
              </details>
              <div className="flex flex-wrap justify-end gap-2 border-t border-border px-5 py-4 sm:px-6">
                <button className="inline-flex min-h-9 items-center gap-2 rounded-full px-3 text-sm font-semibold text-destructive hover:bg-destructive/5 disabled:opacity-50" disabled={busyId === item._id} onClick={() => void deletePackage(item)} type="button"><Trash2 aria-hidden="true" className="size-4" /> Remove</button>
                <Link className="inline-flex min-h-9 items-center rounded-full border border-border px-4 text-sm font-semibold hover:bg-muted" href={`/dashboard/manager/packages/${encodeURIComponent(item._id)}/edit`}>Edit package</Link>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="mt-5 rounded-[1.5rem] border border-dashed border-border bg-card/60 px-6 py-14 text-center">
          <h2 className="display-heading text-3xl">Your package menu is empty.</h2>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">Create a package with pricing, photos, and the menu customers will receive.</p>
          <Link className="mt-5 inline-flex min-h-10 items-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground" href="/dashboard/manager/packages/new"><Plus aria-hidden="true" className="size-4" /> Create your first package</Link>
        </div>
      )}
    </div>
  );
}

export function ManagerPackageForm({ packageId }: { packageId?: string }) {
  const [draft, setDraft] = useState<PackageDraft>(emptyDraft);
  const [categories, setCategories] = useState<CateringCategory[]>([]);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(Boolean(packageId));
  const [isSaving, setIsSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const isEditing = Boolean(packageId);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setIsLoading(true);
      setError("");
      try {
        const [categoryResponse, packageResponse] = await Promise.all([
          fetch(`${(process.env.NEXT_PUBLIC_AUTH_BASE_URL ?? "http://localhost:5000").replace(/\/$/, "")}/api/packages/categories`, { cache: "no-store" }),
          authenticatedApiFetch("/api/manager/packages"),
        ]);
        if (!categoryResponse.ok) throw new Error(await apiErrorMessage(categoryResponse, "Couldn’t load package categories."));
        if (!packageResponse.ok) throw new Error(await apiErrorMessage(packageResponse, "Couldn’t load your packages."));
        const categoryResult = (await categoryResponse.json()) as CategoryResponse;
        const packageResult = (await packageResponse.json()) as PackageListResponse;
        if (cancelled) return;
        setCategories(categoryResult.categories);
        if (packageId) {
          const item = packageResult.packages.find((entry) => entry._id === packageId);
          if (!item) throw new Error("Package not found in your manager account.");
          setDraft(draftFromPackage(item));
        }
      } catch (loadError) {
        if (!cancelled) setError(loadError instanceof Error ? loadError.message : "Couldn’t load the package editor.");
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }
    void load();
    return () => { cancelled = true; };
  }, [packageId]);

  function updateMenuItem(index: number, field: keyof PackageMenuItem, value: string) {
    setDraft((current) => ({
      ...current,
      menuItems: current.menuItems.map((item, itemIndex) => itemIndex === index
        ? { ...item, [field]: value }
        : item),
    }));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSaved(false);
    const imageList = draft.images.split("\n").map((image) => image.trim()).filter(Boolean);
    if (imageList.length < 1 || imageList.length > 8) {
      setError("Add between 1 and 8 package image URLs.");
      return;
    }
    if (draft.menuItems.length < 1 || draft.menuItems.length > 40) {
      setError("Add between 1 and 40 menu items.");
      return;
    }
    const body = {
      name: draft.name,
      description: draft.description,
      categoryId: draft.categoryId,
      images: imageList,
      pricePerPerson: Number(draft.pricePerPerson),
      minimumGuests: Number(draft.minimumGuests),
      menuItems: draft.menuItems.map((item) => ({ ...item, ...(item.image?.trim() ? { image: item.image.trim() } : { image: undefined }) })),
      additionalInfo: draft.additionalInfo,
      isPublished: draft.isPublished,
    };
    setIsSaving(true);
    try {
      const response = await authenticatedApiFetch(
        isEditing ? `/api/manager/packages/${encodeURIComponent(packageId!)}` : "/api/manager/packages",
        { method: isEditing ? "PATCH" : "POST", body: JSON.stringify(body) },
      );
      if (!response.ok) {
        const message = await apiErrorMessage(response, "Couldn’t save this package. Check the fields and try again.");
        setError(message);
        toast.error(message);
        return;
      }
      setSaved(true);
      toast.success(isEditing ? "Package updated successfully." : "Package created successfully.");
      if (!isEditing) setDraft(emptyDraft);
    } catch (saveError) {
      const message = saveError instanceof Error ? saveError.message : "Couldn’t save this package.";
      setError(message);
      toast.error(message);
    } finally {
      setIsSaving(false);
    }
  }

  if (isLoading) return <div aria-busy="true" className="mt-8 h-[32rem] animate-pulse rounded-3xl bg-muted"><span className="sr-only">Loading package editor…</span></div>;

  return (
    <div className="mt-8 max-w-4xl">
      <Link className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-foreground" href="/dashboard/manager/packages"><ArrowLeft aria-hidden="true" className="size-4" /> All packages</Link>
      {error && <p className="mt-4 rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive" role="alert">{error}</p>}
      {saved && <p className="mt-4 rounded-xl border border-emerald-700/20 bg-emerald-700/5 px-4 py-3 text-sm text-emerald-800" role="status">Package {isEditing ? "updated" : "created"} successfully.</p>}
      {!categories.length && <p className="mt-4 rounded-xl border border-amber-700/20 bg-amber-700/5 px-4 py-3 text-sm text-amber-900">No active categories are available. Ask an administrator to add a package category before saving.</p>}

      <form className="mt-5 space-y-6 rounded-[1.5rem] border border-border bg-card p-5 shadow-sm sm:p-7" onSubmit={(event) => void submit(event)}>
        <section className="space-y-4">
          <div><h2 className="text-lg font-semibold">Package details</h2><p className="mt-1 text-sm text-muted-foreground">Customers see these details in the public catering catalog.</p></div>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="space-y-1.5 text-sm font-medium sm:col-span-2">Package name<input className="min-h-11 w-full rounded-xl border border-input bg-background px-3 font-normal outline-none focus-visible:ring-2 focus-visible:ring-ring" maxLength={100} minLength={3} onChange={(event) => setDraft({ ...draft, name: event.target.value })} required value={draft.name} /></label>
            <label className="space-y-1.5 text-sm font-medium sm:col-span-2">Description<textarea className="min-h-28 w-full rounded-xl border border-input bg-background px-3 py-2 font-normal outline-none focus-visible:ring-2 focus-visible:ring-ring" maxLength={3000} minLength={10} onChange={(event) => setDraft({ ...draft, description: event.target.value })} required value={draft.description} /></label>
            <label className="space-y-1.5 text-sm font-medium">Category<select className="min-h-11 w-full rounded-xl border border-input bg-background px-3 font-normal outline-none focus-visible:ring-2 focus-visible:ring-ring" onChange={(event) => setDraft({ ...draft, categoryId: event.target.value })} required value={draft.categoryId}><option value="">Choose category</option>{categories.map((category) => <option key={category._id} value={category._id}>{category.name}</option>)}</select></label>
            <label className="space-y-1.5 text-sm font-medium">Price per person (BDT)<input className="min-h-11 w-full rounded-xl border border-input bg-background px-3 font-normal outline-none focus-visible:ring-2 focus-visible:ring-ring" max={10000000} min={1} onChange={(event) => setDraft({ ...draft, pricePerPerson: event.target.value })} required type="number" value={draft.pricePerPerson} /></label>
            <label className="space-y-1.5 text-sm font-medium">Minimum guests<input className="min-h-11 w-full rounded-xl border border-input bg-background px-3 font-normal outline-none focus-visible:ring-2 focus-visible:ring-ring" max={100000} min={1} onChange={(event) => setDraft({ ...draft, minimumGuests: event.target.value })} required type="number" value={draft.minimumGuests} /></label>
            <label className="space-y-1.5 text-sm font-medium sm:col-span-2">Package image URLs <span className="font-normal text-muted-foreground">(one URL per line, up to 8)</span><textarea className="min-h-24 w-full rounded-xl border border-input bg-background px-3 py-2 font-normal outline-none focus-visible:ring-2 focus-visible:ring-ring" onChange={(event) => setDraft({ ...draft, images: event.target.value })} placeholder="https://example.com/package.jpg" required value={draft.images} /></label>
            <label className="space-y-1.5 text-sm font-medium sm:col-span-2">Additional information <span className="font-normal text-muted-foreground">(optional)</span><textarea className="min-h-20 w-full rounded-xl border border-input bg-background px-3 py-2 font-normal outline-none focus-visible:ring-2 focus-visible:ring-ring" maxLength={2000} onChange={(event) => setDraft({ ...draft, additionalInfo: event.target.value })} value={draft.additionalInfo} /></label>
          </div>
        </section>

        <section className="space-y-4 border-t border-border pt-6">
          <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-lg font-semibold">Menu items</h2><p className="mt-1 text-sm text-muted-foreground">Add the dishes included in this package.</p></div><button className="inline-flex min-h-9 items-center gap-2 rounded-full border border-border px-3 text-sm font-semibold hover:bg-muted disabled:opacity-50" disabled={draft.menuItems.length >= 40} onClick={() => setDraft((current) => ({ ...current, menuItems: [...current.menuItems, { name: "", description: "", category: "Main Course" }] }))} type="button"><Plus aria-hidden="true" className="size-4" /> Add item</button></div>
          {draft.menuItems.map((item, index) => (
            <div className="grid gap-3 rounded-2xl bg-muted/45 p-4 sm:grid-cols-2" key={index}>
              <div className="flex items-center justify-between sm:col-span-2"><p className="text-sm font-semibold">Menu item {index + 1}</p><button aria-label={`Remove menu item ${index + 1}`} className="rounded-full p-2 text-destructive hover:bg-destructive/10 disabled:opacity-40" disabled={draft.menuItems.length <= 1} onClick={() => setDraft((current) => ({ ...current, menuItems: current.menuItems.filter((_, itemIndex) => itemIndex !== index) }))} type="button"><Trash2 aria-hidden="true" className="size-4" /></button></div>
              <label className="space-y-1.5 text-sm font-medium">Name<input className="min-h-10 w-full rounded-xl border border-input bg-background px-3 font-normal" maxLength={100} minLength={2} onChange={(event) => updateMenuItem(index, "name", event.target.value)} required value={item.name} /></label>
              <label className="space-y-1.5 text-sm font-medium">Category<select className="min-h-10 w-full rounded-xl border border-input bg-background px-3 font-normal" onChange={(event) => updateMenuItem(index, "category", event.target.value)} value={item.category}>{menuCategories.map((category) => <option key={category}>{category}</option>)}</select></label>
              <label className="space-y-1.5 text-sm font-medium sm:col-span-2">Short description<textarea className="min-h-20 w-full rounded-xl border border-input bg-background px-3 py-2 font-normal" maxLength={500} onChange={(event) => updateMenuItem(index, "description", event.target.value)} required value={item.description} /></label>
              <label className="space-y-1.5 text-sm font-medium sm:col-span-2">Image URL <span className="font-normal text-muted-foreground">(optional)</span><input className="min-h-10 w-full rounded-xl border border-input bg-background px-3 font-normal" onChange={(event) => updateMenuItem(index, "image", event.target.value)} type="url" value={item.image ?? ""} /></label>
            </div>
          ))}
        </section>

        <section className="flex flex-wrap items-center justify-between gap-4 border-t border-border pt-5">
          <label className="inline-flex items-center gap-3 text-sm font-medium"><input checked={draft.isPublished} className="size-4 accent-primary" onChange={(event) => setDraft({ ...draft, isPublished: event.target.checked })} type="checkbox" /> Visible to customers</label>
          <button className="min-h-11 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50" disabled={isSaving || !categories.length} type="submit">{isSaving ? "Saving…" : isEditing ? "Save changes" : "Create package"}</button>
        </section>
      </form>
    </div>
  );
}
