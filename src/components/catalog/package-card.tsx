import Link from "next/link";
import { ArrowUpRight, Users } from "lucide-react";
import { formatPrice, type CateringPackage } from "@/lib/catalog";

export function PackageCard({ item }: { item: CateringPackage }) {
  const image = item.images.find((entry) => entry.trim().length > 0);

  return (
    <article className="group overflow-hidden rounded-[1.5rem] border border-border/80 bg-card shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/5">
      <Link
        aria-label={`View ${item.name} catering package`}
        className="block focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-ring"
        href={`/packages/${encodeURIComponent(item._id)}`}
      >
        <div className="relative aspect-[1.45] overflow-hidden bg-[radial-gradient(circle_at_70%_25%,rgba(241,199,112,0.4),transparent_32%),linear-gradient(145deg,#dce5d4,#f1e8d6_55%,#e0c9a7)]">
          {image ? (
            // Package images are supplied by the catalog API and may come from manager-hosted sources.
            // eslint-disable-next-line @next/next/no-img-element
            <img
              alt={item.name}
              className="size-full object-cover transition duration-500 group-hover:scale-[1.04]"
              loading="lazy"
              src={image}
            />
          ) : (
            <div aria-hidden="true" className="absolute inset-0 grid place-items-center">
              <div className="grid size-40 place-items-center rounded-full border border-white/70 bg-[#f6eddd]/85 shadow-[0_18px_45px_rgba(77,66,43,0.15)] sm:size-48">
                <div className="grid size-[78%] place-items-center rounded-full border border-[#718c70]/35 bg-[#e8d4ae]">
                  <div className="size-[58%] rounded-full border border-white/60 bg-[#f6eddd] shadow-inner" />
                </div>
              </div>
            </div>
          )}
          {item.category && (
            <span className="absolute left-4 top-4 rounded-full border border-white/60 bg-background/90 px-3 py-1.5 text-xs font-semibold text-primary shadow-sm backdrop-blur">
              {item.category.name}
            </span>
          )}
          <span className="absolute bottom-4 right-4 grid size-10 place-items-center rounded-full bg-primary text-primary-foreground shadow-lg transition group-hover:rotate-45">
            <ArrowUpRight aria-hidden="true" className="size-4" />
          </span>
        </div>
        <div className="p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <h2 className="display-heading text-2xl leading-tight text-foreground sm:text-[1.7rem]">
              {item.name}
            </h2>
            <span className="shrink-0 rounded-full bg-secondary px-3 py-1.5 text-xs font-semibold text-secondary-foreground">
              {formatPrice(item.pricePerPerson)} <span className="font-normal">/ guest</span>
            </span>
          </div>
          <p className="mt-3 line-clamp-2 min-h-12 text-sm leading-6 text-muted-foreground">
            {item.description}
          </p>
          <div className="mt-5 flex items-center gap-2 border-t border-border pt-4 text-xs font-medium text-muted-foreground">
            <Users aria-hidden="true" className="size-4 text-primary" />
            Minimum {item.minimumGuests} guests
          </div>
        </div>
      </Link>
    </article>
  );
}
