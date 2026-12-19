import Link from "next/link";
import { Suspense } from "react";
import { ArrowLeft, ArrowRight, Search, SlidersHorizontal } from "lucide-react";
import { PackageCard } from "@/components/catalog/package-card";
import { CateringAssistant } from "@/components/catalog/catering-assistant";
import {
  getCategories,
  getPackages,
  type PackageQuery,
} from "@/lib/catalog";

type SearchValues = Record<string, string | string[] | undefined>;

function firstValue(value: string | string[] | undefined) {
  return typeof value === "string" ? value : "";
}

function positivePage(value: string) {
  const parsed = Number(value);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : 1;
}

function validPrice(value: string): number | undefined {
  if (!value.trim()) return undefined;
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : undefined;
}

function pageHref(page: number, query: PackageQuery) {
  const params = new URLSearchParams();
  params.set("page", String(page));
  if (query.search) params.set("search", query.search);
  if (query.categoryId) params.set("categoryId", query.categoryId);
  if (query.minPrice !== undefined) params.set("minPrice", String(query.minPrice));
  if (query.maxPrice !== undefined) params.set("maxPrice", String(query.maxPrice));
  if (query.sort && query.sort !== "newest") params.set("sort", query.sort);
  return `/packages?${params.toString()}`;
}

async function PackageResults({ searchParams }: { searchParams: Promise<SearchValues> }) {
  const values = await searchParams;
  const rawSearch = firstValue(values.search).trim().slice(0, 100);
  const rawCategory = firstValue(values.categoryId);
  const categoryId = /^[a-f\d]{24}$/i.test(rawCategory) ? rawCategory : undefined;
  const rawMinPrice = firstValue(values.minPrice);
  const rawMaxPrice = firstValue(values.maxPrice);
  const minPrice = validPrice(rawMinPrice);
  const maxPrice = validPrice(rawMaxPrice);
  const invalidPrice = (rawMinPrice !== "" && minPrice === undefined)
    || (rawMaxPrice !== "" && maxPrice === undefined);
  const rawSort = firstValue(values.sort);
  const sort: PackageQuery["sort"] = ["price_asc", "price_desc"].includes(rawSort)
    ? rawSort as "price_asc" | "price_desc"
    : "newest";
  const requestedPage = positivePage(firstValue(values.page));
  const invalidPriceRange = minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice;
  const query: PackageQuery = {
    page: requestedPage,
    limit: 9,
    ...(rawSearch ? { search: rawSearch } : {}),
    ...(categoryId ? { categoryId } : {}),
    ...(!invalidPriceRange && minPrice !== undefined ? { minPrice } : {}),
    ...(!invalidPriceRange && maxPrice !== undefined ? { maxPrice } : {}),
    sort,
  };
  const [{ categories }, result] = await Promise.all([
    getCategories(),
    getPackages(query),
  ]);

  return (
    <>
      <form action="/packages" className="rounded-[1.5rem] border border-border bg-card p-4 shadow-sm sm:p-5" method="get">
        <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-foreground">
          <SlidersHorizontal aria-hidden="true" className="size-4 text-primary" />
          Find your menu
        </div>
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-[1.5fr_1fr_0.8fr_0.8fr_1fr_auto]">
          <label className="relative block">
            <span className="sr-only">Search packages</span>
            <Search aria-hidden="true" className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              className="h-11 w-full rounded-xl border border-input bg-background pl-10 pr-3 text-sm outline-none transition placeholder:text-muted-foreground focus:border-ring focus:ring-2 focus:ring-ring/20"
              defaultValue={rawSearch}
              name="search"
              placeholder="Search menus"
              type="search"
            />
          </label>
          <label>
            <span className="sr-only">Category</span>
            <select
              className="h-11 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none transition focus:border-ring focus:ring-2 focus:ring-ring/20"
              defaultValue={categoryId ?? ""}
              name="categoryId"
            >
              <option value="">All categories</option>
              {categories.map((category) => (
                <option key={category._id} value={category._id}>{category.name}</option>
              ))}
            </select>
          </label>
          <label>
            <span className="sr-only">Minimum price per guest</span>
            <input
              className="h-11 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none transition placeholder:text-muted-foreground focus:border-ring focus:ring-2 focus:ring-ring/20"
              defaultValue={rawMinPrice}
              min="0"
              name="minPrice"
              placeholder="Min BDT / guest"
              step="1"
              type="number"
            />
          </label>
          <label>
            <span className="sr-only">Maximum price per guest</span>
            <input
              className="h-11 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none transition placeholder:text-muted-foreground focus:border-ring focus:ring-2 focus:ring-ring/20"
              defaultValue={rawMaxPrice}
              min="0"
              name="maxPrice"
              placeholder="Max BDT / guest"
              step="1"
              type="number"
            />
          </label>
          <label>
            <span className="sr-only">Sort packages</span>
            <select
              className="h-11 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none transition focus:border-ring focus:ring-2 focus:ring-ring/20"
              defaultValue={sort}
              name="sort"
            >
              <option value="newest">Newest first</option>
              <option value="price_asc">Price: low to high</option>
              <option value="price_desc">Price: high to low</option>
            </select>
          </label>
          <button className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring" type="submit">
            <Search aria-hidden="true" className="size-4" />
            Search
          </button>
        </div>
        {(invalidPriceRange || invalidPrice) && (
          <p className="mt-3 text-sm text-destructive" role="alert">
            {invalidPrice
              ? "Enter a valid non-negative price for each price filter."
              : "Minimum price must be less than or equal to maximum price."}
          </p>
        )}
      </form>

      <div className="mt-8 flex items-center justify-between gap-4">
        <p className="text-sm text-muted-foreground" aria-live="polite">
          {result.pagination.total} {result.pagination.total === 1 ? "package" : "packages"} found
        </p>
        {(rawSearch || categoryId || minPrice !== undefined || maxPrice !== undefined || sort !== "newest") && (
          <Link className="text-sm font-semibold text-primary underline-offset-4 hover:underline" href="/packages">
            Clear filters
          </Link>
        )}
      </div>

      {result.packages.length > 0 ? (
        <>
          <div className="mt-5 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {result.packages.map((item) => <PackageCard item={item} key={item._id} />)}
          </div>
          {result.pagination.totalPages > 1 && (
            <nav aria-label="Package pages" className="mt-10 flex items-center justify-center gap-3">
              {result.pagination.page > 1 ? (
                <Link
                  aria-label="Previous page"
                  className="inline-flex size-11 items-center justify-center rounded-full border border-border bg-card transition hover:border-primary/40 hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  href={pageHref(result.pagination.page - 1, query)}
                >
                  <ArrowLeft aria-hidden="true" className="size-4" />
                </Link>
              ) : (
                <span aria-hidden="true" className="grid size-11 place-items-center rounded-full border border-border/60 text-muted-foreground/40">
                  <ArrowLeft className="size-4" />
                </span>
              )}
              <span className="px-3 text-sm font-medium text-muted-foreground">
                Page {result.pagination.page} of {result.pagination.totalPages}
              </span>
              {result.pagination.page < result.pagination.totalPages ? (
                <Link
                  aria-label="Next page"
                  className="inline-flex size-11 items-center justify-center rounded-full border border-border bg-card transition hover:border-primary/40 hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  href={pageHref(result.pagination.page + 1, query)}
                >
                  <ArrowRight aria-hidden="true" className="size-4" />
                </Link>
              ) : (
                <span aria-hidden="true" className="grid size-11 place-items-center rounded-full border border-border/60 text-muted-foreground/40">
                  <ArrowRight className="size-4" />
                </span>
              )}
            </nav>
          )}
        </>
      ) : (
        <div className="mt-5 rounded-[1.5rem] border border-dashed border-border bg-card/60 px-6 py-16 text-center">
          <h2 className="display-heading text-3xl">No menus match just yet.</h2>
          <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-muted-foreground">
            Try changing your search or filters, or check back as more packages are published.
          </p>
          <Link className="mt-6 inline-flex min-h-11 items-center rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring" href="/packages">
            Show all packages
          </Link>
        </div>
      )}
    </>
  );
}

export default function PackagesPage({ searchParams }: { searchParams: Promise<SearchValues> }) {
  return (
    <section className="site-container py-14 sm:py-20">
      <div className="max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-[0.17em] text-primary">
          CaterPro catering services
        </p>
        <h1 className="display-heading mt-4 text-5xl leading-[1.02] sm:text-6xl">
          Find a menu for your gathering.
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
          Compare published packages by menu, category, and price per guest. Open a package to see its menu and details.
        </p>
      </div>
      <div className="mt-9">
        <Suspense
          fallback={
            <div className="h-[30rem] animate-pulse rounded-[1.5rem] bg-muted" aria-label="Loading package catalog" />
          }
        >
          <PackageResults searchParams={searchParams} />
        </Suspense>
      </div>
      <CateringAssistant />
    </section>
  );
}
