"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, RefreshCw, Search, UtensilsCrossed } from "lucide-react";
import { PackageCard } from "@/components/catalog/package-card";
import { apiErrorMessage, authenticatedApiFetch } from "@/lib/authenticated-api";
import type { CateringPackage } from "@/lib/catalog";

type PackageListResponse = {
  success: true;
  packages: CateringPackage[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
};

export function CustomerPackages() {
  const [packages, setPackages] = useState<CateringPackage[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  const load = useCallback(async () => {
    setIsLoading(true);
    setError("");
    try {
      const response = await authenticatedApiFetch("/api/packages?limit=24&sort=newest");
      if (!response.ok) {
        setError(await apiErrorMessage(response, "Couldn’t load the catering catalog."));
        return;
      }
      const result = (await response.json()) as PackageListResponse;
      setPackages(result.packages);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Couldn’t load the catering catalog.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load, refreshKey]);

  const categories = useMemo(() => {
    const unique = new Map<string, string>();
    for (const item of packages) {
      if (item.category) unique.set(item.category.id, item.category.name);
    }
    return Array.from(unique, ([id, name]) => ({ id, name })).sort((a, b) => a.name.localeCompare(b.name));
  }, [packages]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return packages.filter((item) => {
      if (categoryId && item.category?.id !== categoryId) return false;
      if (!query) return true;
      return (
        item.name.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query) ||
        (item.category?.name ?? "").toLowerCase().includes(query)
      );
    });
  }, [categoryId, packages, search]);

  return (
    <div className="mt-8">
      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 sm:flex-row sm:items-center">
        <label className="relative flex-1" htmlFor="customer-package-search">
          <span className="sr-only">Search catering packages</span>
          <Search aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            className="min-h-11 w-full rounded-full border border-border bg-background pl-11 pr-4 text-sm outline-none transition placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-ring/30"
            id="customer-package-search"
            maxLength={100}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by dish, menu, or occasion"
            type="search"
            value={search}
          />
        </label>
        <label className="sm:w-56" htmlFor="customer-package-category">
          <span className="sr-only">Filter by category</span>
          <select
            className="min-h-11 w-full rounded-full border border-border bg-background px-4 text-sm outline-none transition focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-ring/30"
            id="customer-package-category"
            onChange={(event) => setCategoryId(event.target.value)}
            value={categoryId}
          >
            <option value="">All categories</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>{category.name}</option>
            ))}
          </select>
        </label>
        <button
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-border px-4 text-sm font-semibold transition hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:opacity-60"
          disabled={isLoading}
          onClick={() => setRefreshKey((value) => value + 1)}
          type="button"
        >
          <RefreshCw aria-hidden="true" className={`size-4 ${isLoading ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>

      {isLoading ? (
        <div aria-busy="true" className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((item) => (
            <div className="h-80 animate-pulse rounded-[1.5rem] bg-muted" key={item} />
          ))}
          <span className="sr-only">Loading catering packages…</span>
        </div>
      ) : error ? (
        <div className="mt-6 rounded-2xl border border-destructive/30 bg-destructive/5 p-6 text-center">
          <p className="text-sm text-destructive" role="alert">{error}</p>
          <button
            className="mt-4 inline-flex min-h-10 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground"
            onClick={() => setRefreshKey((value) => value + 1)}
            type="button"
          >
            <RefreshCw aria-hidden="true" className="size-4" />
            Try again
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="mt-6 rounded-[1.5rem] border border-dashed border-border bg-card/60 px-6 py-12 text-center">
          <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-secondary text-primary">
            <UtensilsCrossed aria-hidden="true" className="size-5" />
          </span>
          <h2 className="display-heading mt-4 text-2xl">
            {packages.length === 0 ? "No packages are published yet." : "No menus match your search."}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
            {packages.length === 0
              ? "Check back soon — catering partners are adding new menus."
              : "Try a different keyword or clear the category filter."}
          </p>
          {packages.length > 0 && (
            <button
              className="mt-5 inline-flex min-h-10 items-center rounded-full border border-border px-5 text-sm font-semibold transition hover:bg-muted"
              onClick={() => { setSearch(""); setCategoryId(""); }}
              type="button"
            >
              Clear filters
            </button>
          )}
        </div>
      ) : (
        <>
          <p className="mt-5 text-sm text-muted-foreground">
            Showing {filtered.length} of {packages.length} published package{packages.length === 1 ? "" : "s"}
          </p>
          <div className="mt-4 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {filtered.map((item) => <PackageCard item={item} key={item._id} />)}
          </div>
          <Link
            className="mt-7 inline-flex min-h-11 items-center gap-2 rounded-full border border-border bg-card px-5 text-sm font-semibold transition hover:border-primary/35 hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
            href="/packages"
          >
            Open full catalog with filters
            <ArrowUpRight aria-hidden="true" className="size-4" />
          </Link>
        </>
      )}
    </div>
  );
}
