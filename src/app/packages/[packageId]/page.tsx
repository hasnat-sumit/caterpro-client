import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Check, Users } from "lucide-react";
import { formatPrice, getPackage } from "@/lib/catalog";
import { PackageGallery } from "@/components/catalog/package-gallery";

type PackagePageProps = { params: Promise<{ packageId: string }> };

export async function generateMetadata({ params }: PackagePageProps): Promise<Metadata> {
  const { packageId } = await params;
  const item = await getPackage(packageId);
  return { title: item?.name ?? "Catering package" };
}

export default async function PackageDetailPage({ params }: PackagePageProps) {
  const { packageId } = await params;
  const item = await getPackage(packageId);
  if (!item) notFound();

  return (
    <article className="site-container py-10 sm:py-14">
      <Link
        className="inline-flex min-h-10 items-center gap-2 rounded-full px-3 text-sm font-semibold text-muted-foreground transition hover:bg-muted hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        href="/packages"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        All catering packages
      </Link>

      <div className="mt-6 grid items-start gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:gap-12">
        <div>
          <PackageGallery
            categoryName={item.category?.name}
            images={item.images}
            name={item.name}
          />
          {item.menuItems.some((menuItem) => menuItem.image) && (
            <div className="mt-10">
              <p className="text-xs font-semibold uppercase tracking-[0.17em] text-primary">A taste of the menu</p>
              <h2 className="display-heading mt-2 text-2xl sm:text-3xl">Dishes from this package</h2>
              <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3">
                {item.menuItems.filter((menuItem) => menuItem.image).slice(0, 6).map((menuItem, index) => (
                  <figure className="overflow-hidden rounded-2xl border border-border bg-card" key={`${menuItem.name}-dish-${index}`}>
                    {/* Menu images are supplied by the catalog API. */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      alt={menuItem.name}
                      className="aspect-[1.4] w-full object-cover"
                      loading="lazy"
                      src={menuItem.image}
                    />
                    <figcaption className="px-3 py-2 text-xs font-semibold text-foreground">{menuItem.name}</figcaption>
                  </figure>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="lg:sticky lg:top-28">
          <p className="text-xs font-semibold uppercase tracking-[0.17em] text-primary">
            Catering package
          </p>
          <h1 className="display-heading mt-4 text-4xl leading-tight sm:text-5xl">
            {item.name}
          </h1>
          <p className="mt-5 whitespace-pre-line text-base leading-7 text-muted-foreground">
            {item.description}
          </p>
          <div className="mt-7 grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-border bg-card p-4">
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Price per guest
              </p>
              <p className="display-heading mt-2 text-3xl text-primary">
                {formatPrice(item.pricePerPerson)}
              </p>
            </div>
            <div className="rounded-2xl border border-border bg-card p-4">
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Minimum group size
              </p>
              <p className="mt-2 flex items-center gap-2 text-lg font-semibold">
                <Users aria-hidden="true" className="size-5 text-primary" />
                {item.minimumGuests} guests
              </p>
            </div>
          </div>
          {item.additionalInfo && (
            <div className="mt-6 rounded-2xl bg-secondary/60 p-5">
              <h2 className="text-sm font-semibold text-secondary-foreground">A few more details</h2>
              <p className="mt-2 whitespace-pre-line text-sm leading-6 text-secondary-foreground/85">
                {item.additionalInfo}
              </p>
            </div>
          )}
          {item.manager && (
            <div className="mt-6 border-t border-border pt-5">
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Catering partner
              </p>
              <p className="mt-1 font-semibold text-foreground">{item.manager.businessName || item.manager.name}</p>
              {item.manager.businessDescription && <p className="mt-2 text-sm leading-6 text-muted-foreground">{item.manager.businessDescription}</p>}
              {item.manager.businessAddress && <p className="mt-2 text-sm text-muted-foreground">{item.manager.businessAddress}</p>}
              {item.manager.businessPhone && <p className="mt-1 text-sm text-muted-foreground">{item.manager.businessPhone}</p>}
            </div>
          )}
          <Link
            className="mt-6 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-sm transition hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
            href={`/packages/${encodeURIComponent(item._id)}/book`}
          >
            Book this package
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>

      <section className="mt-16 border-t border-border pt-10 sm:mt-20 sm:pt-12">
        <p className="text-xs font-semibold uppercase tracking-[0.17em] text-primary">On the menu</p>
        <h2 className="display-heading mt-3 text-4xl">A table worth gathering around.</h2>
        {item.menuItems.length > 0 ? (
          <ul className="mt-7 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {item.menuItems.map((menuItem, index) => (
              <li className="overflow-hidden rounded-2xl border border-border bg-card" key={`${menuItem.name}-${index}`}>
                {menuItem.image && (
                  // Menu images are supplied by the catalog API.
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    alt={menuItem.name}
                    className="aspect-[1.7] w-full object-cover"
                    loading="lazy"
                    src={menuItem.image}
                  />
                )}
                <div className="flex items-start gap-3 p-5">
                  <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-full bg-secondary text-primary">
                    <Check aria-hidden="true" className="size-4" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-primary">
                      {menuItem.category}
                    </p>
                    <h3 className="display-heading mt-1 text-2xl">{menuItem.name}</h3>
                    {menuItem.description && (
                      <p className="mt-2 text-sm leading-6 text-muted-foreground">
                        {menuItem.description}
                      </p>
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-4 text-sm leading-6 text-muted-foreground">
            Menu details for this package will be added soon.
          </p>
        )}
      </section>
      {item.reviews?.length ? <section className="mt-14 border-t border-border pt-10">
        <div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs font-semibold uppercase tracking-[0.17em] text-primary">Customer notes</p><h2 className="display-heading mt-2 text-3xl">Guest reviews</h2></div><p className="text-sm font-semibold text-primary">★ {item.reviewSummary?.averageRating.toFixed(1)} · {item.reviewSummary?.count} review{item.reviewSummary?.count === 1 ? "" : "s"}</p></div>
        <div className="mt-5 grid gap-4 md:grid-cols-2">{item.reviews.map((review, index) => <article className="rounded-2xl border border-border bg-card p-5" key={`${review.customerName}-${index}`}><p className="font-semibold text-primary">{"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}</p><p className="mt-3 whitespace-pre-line text-sm leading-6 text-muted-foreground">{review.comment}</p><p className="mt-4 text-sm font-semibold">{review.customerName}</p></article>)}</div>
      </section> : null}
    </article>
  );
}
