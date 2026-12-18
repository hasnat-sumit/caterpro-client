import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Compass, Heart, Utensils } from "lucide-react";

export const metadata: Metadata = {
  title: "About CaterPro",
  description: "Learn about CaterPro and our approach to finding catering for your gathering.",
};

const principles = [
  {
    icon: Compass,
    title: "Clear choices",
    body: "See package menus, guest minimums, and per-person prices together while you compare.",
  },
  {
    icon: Heart,
    title: "Made for real gatherings",
    body: "Browse options for the occasions that bring friends, family, and colleagues to one table.",
  },
  {
    icon: Utensils,
    title: "Local food teams",
    body: "CaterPro gives catering teams a place to share their menus with people planning an event.",
  },
];

export default function AboutPage() {
  return (
    <div>
      <section className="border-b border-border/70 bg-card/55">
        <div className="site-container py-16 sm:py-24">
          <p className="text-xs font-semibold uppercase tracking-[0.17em] text-primary">About CaterPro</p>
          <h1 className="display-heading mt-4 max-w-4xl text-5xl leading-[1.02] sm:text-6xl md:text-7xl">
            A little less planning stress. A lot more time around the table.
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
            CaterPro is a catering service platform built to make it easier to discover and compare menus for your next gathering.
          </p>
          <Link
            className="mt-8 inline-flex min-h-12 items-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
            href="/packages"
          >
            Browse catering packages
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
      </section>

      <section className="site-container py-16 sm:py-20">
        <div className="grid gap-10 md:grid-cols-[0.7fr_1.3fr] md:gap-16">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.17em] text-primary">Why we&apos;re here</p>
            <h2 className="display-heading mt-3 text-4xl leading-tight">Good food makes a gathering feel like yours.</h2>
          </div>
          <div className="space-y-5 text-base leading-7 text-muted-foreground">
            <p>
              Choosing catering can mean comparing menus, prices, and practical details across many places. CaterPro brings published packages into one browseable catalog so hosts can get a clearer first look.
            </p>
            <p>
              We&apos;re building a shared space for people planning an event and the catering teams who make those events memorable. The catalog is the first step: useful package details, easy to compare, in one place.
            </p>
          </div>
        </div>
      </section>

      <section className="bg-secondary/45 py-16 sm:py-20">
        <div className="site-container">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.17em] text-primary">The CaterPro approach</p>
            <h2 className="display-heading mt-3 text-4xl sm:text-5xl">Simple details, better decisions.</h2>
          </div>
          <div className="mt-9 grid gap-4 md:grid-cols-3">
            {principles.map(({ icon: Icon, title, body }, index) => (
              <article className="rounded-[1.5rem] border border-border/70 bg-card p-6 sm:p-7" key={title}>
                <span className="grid size-11 place-items-center rounded-2xl bg-secondary text-primary">
                  <Icon aria-hidden="true" className="size-5" />
                </span>
                <p className="mt-6 text-xs font-semibold uppercase tracking-wide text-primary">0{index + 1}</p>
                <h3 className="display-heading mt-2 text-2xl">{title}</h3>
                <p className="mt-3 text-sm leading-6 text-muted-foreground">{body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
