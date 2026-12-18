import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getPackages } from "@/lib/catalog";
import { PackageCard } from "@/components/catalog/package-card";

export async function FeaturedPackages() {
  const { packages } = await getPackages({ limit: 3, sort: "newest" });

  return (
    <section className="site-container py-20 sm:py-24">
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.17em] text-primary">
            A place to begin
          </p>
          <h2 className="display-heading mt-3 text-4xl leading-tight sm:text-5xl">
            Menus made for sharing.
          </h2>
          <p className="mt-3 max-w-xl leading-7 text-muted-foreground">
            Browse published catering packages and find a menu that fits your gathering.
          </p>
        </div>
        <Link
          className="inline-flex min-h-11 items-center gap-2 self-start rounded-full border border-border bg-card px-5 text-sm font-semibold transition hover:border-primary/35 hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring sm:self-auto"
          href="/packages"
        >
          See all packages
          <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      </div>

      {packages.length > 0 ? (
        <div className="mt-9 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {packages.map((item) => <PackageCard item={item} key={item._id} />)}
        </div>
      ) : (
        <div className="mt-9 rounded-[1.5rem] border border-dashed border-border bg-card/60 px-6 py-12 text-center">
          <h3 className="display-heading text-2xl">New menus are on the way.</h3>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Published catering packages will appear here when they are available.
          </p>
        </div>
      )}
    </section>
  );
}
