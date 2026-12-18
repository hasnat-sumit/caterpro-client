import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, MessageCircle, Search } from "lucide-react";

export const metadata: Metadata = {
  title: "Contact CaterPro",
  description: "Find your way around CaterPro and explore catering packages.",
};

export default function ContactPage() {
  return (
    <section className="site-container grid min-h-[60vh] items-center gap-10 py-16 md:grid-cols-[1.05fr_0.95fr] md:py-24">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.17em] text-primary">Contact CaterPro</p>
        <h1 className="display-heading mt-4 max-w-2xl text-5xl leading-[1.03] sm:text-6xl">
          We&apos;re making it easier to find the right next step.
        </h1>
        <p className="mt-6 max-w-xl text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
          Direct support and message delivery are still being set up. In the meantime, you can explore available catering packages or learn more about the platform here.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
            href="/packages"
          >
            Browse packages
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
          <Link
            className="inline-flex min-h-12 items-center justify-center rounded-full border border-border bg-card px-6 text-sm font-semibold transition hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
            href="/about"
          >
            About CaterPro
          </Link>
        </div>
      </div>

      <div className="rounded-[2rem] border border-border bg-card p-6 shadow-sm sm:p-8">
        <div className="grid size-12 place-items-center rounded-2xl bg-secondary text-primary">
          <MessageCircle aria-hidden="true" className="size-5" />
        </div>
        <h2 className="display-heading mt-6 text-3xl">Looking for something specific?</h2>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          The package catalog shows current menus, categories, guest minimums, and prices. You can search and filter the listings to narrow down the options.
        </p>
        <Link
          className="mt-6 inline-flex min-h-10 items-center gap-2 rounded-full px-3 text-sm font-semibold text-primary transition hover:bg-secondary/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          href="/packages"
        >
          <Search aria-hidden="true" className="size-4" />
          Search the catalog
        </Link>
      </div>
    </section>
  );
}
