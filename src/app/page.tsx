import Link from "next/link";
import { Suspense } from "react";
import { ArrowDown, ArrowRight, CalendarDays, Sparkles } from "lucide-react";
import { FeaturedPackages } from "@/components/catalog/featured-packages";
import {
  CustomerTestimonials,
  HowItWorks,
  PartnerCta,
  PopularCategories,
  WhyChooseCaterPro,
} from "@/components/site/home-sections";

export default function Home() {
  return (
    <div className="overflow-hidden">
      <section className="site-container grid min-h-[38rem] items-center gap-12 py-16 md:min-h-[43rem] md:grid-cols-[1.03fr_0.97fr] md:gap-8 md:py-20">
        <div className="relative z-10 max-w-2xl">
          <p className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-secondary/70 px-3.5 py-2 text-xs font-semibold uppercase tracking-[0.15em] text-primary">
            <Sparkles aria-hidden="true" className="size-3.5" />
            Gather well, eat well
          </p>
          <h1 className="display-heading mt-7 max-w-[12ch] text-5xl leading-[0.99] text-foreground sm:text-6xl md:text-7xl">
            Make room for a little more <em className="text-primary">joy.</em>
          </h1>
          <p className="mt-6 max-w-lg text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
            From a family table to a full room of guests, find catering that
            makes getting together the best part of the plan.
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Link
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/10 transition hover:-translate-y-0.5 hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
              href="/packages"
            >
              Explore catering services
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
            <Link
              className="inline-flex min-h-12 items-center justify-center rounded-full border border-border bg-card/70 px-6 text-sm font-semibold text-foreground transition hover:border-primary/30 hover:bg-card focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
              href="/register"
            >
              Become a catering partner
            </Link>
          </div>
          <div className="mt-12 flex items-center gap-3 border-t border-border pt-6 text-sm text-muted-foreground">
            <span className="grid size-9 place-items-center rounded-full bg-accent/45 text-primary">
              <CalendarDays aria-hidden="true" className="size-4" />
            </span>
            <span>Thoughtful options for your next occasion</span>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-[34rem] md:ml-auto">
          <div
            aria-hidden="true"
            className="absolute -right-12 -top-12 size-40 rounded-full bg-accent/40 blur-3xl"
          />
          <div className="relative overflow-hidden rounded-[2rem] bg-[#244c3d] p-5 text-white shadow-2xl shadow-[#244c3d]/15 sm:p-8">
            <div className="absolute -right-16 -top-20 size-64 rounded-full border border-white/10" />
            <div className="absolute -right-6 -top-10 size-44 rounded-full border border-white/10" />
            <div className="relative flex min-h-[27rem] flex-col justify-between overflow-hidden rounded-[1.4rem] border border-white/10 bg-[radial-gradient(ellipse_at_52%_40%,rgba(239,199,113,0.24),transparent_54%),linear-gradient(145deg,rgba(255,255,255,0.08),rgba(255,255,255,0.015))] p-6 sm:min-h-[31rem] sm:p-8">
              <div className="flex items-start justify-between gap-4">
                <p className="max-w-[13rem] text-sm leading-6 text-white/75">
                  Good things happen when everyone gets a seat at the table.
                </p>
                <span className="grid size-11 shrink-0 place-items-center rounded-full border border-white/15 bg-white/10 text-[#f4ce78]">
                  <Sparkles aria-hidden="true" className="size-5" />
                </span>
              </div>

              <div className="relative mx-auto grid aspect-square w-[min(70%,17rem)] place-items-center rounded-full border border-white/25 bg-[#f1e7d4] shadow-[0_25px_70px_rgba(0,0,0,0.22)]">
                <div className="absolute inset-[8%] rounded-full border border-[#718c70]/35" />
                <div className="absolute inset-[17%] rounded-full bg-[#e8d4ae]" />
                <div className="absolute inset-[22%] rounded-full border border-white/60 bg-[#f6eddd]" />
                <div className="absolute left-[32%] top-[33%] size-[17%] rounded-full bg-[#b6603e] shadow-[0_4px_10px_rgba(66,42,24,0.16)]" />
                <div className="absolute right-[29%] top-[38%] size-[14%] rounded-full bg-[#8c9f56] shadow-[0_4px_10px_rgba(66,42,24,0.16)]" />
                <div className="absolute bottom-[29%] left-[38%] size-[18%] rounded-full bg-[#e8b94c] shadow-[0_4px_10px_rgba(66,42,24,0.16)]" />
                <div className="absolute bottom-[35%] right-[27%] size-[8%] rounded-full bg-[#bb7a43]" />
                <div className="absolute left-[23%] top-[49%] size-[7%] rounded-full bg-[#718c70]" />
                <div className="absolute right-[40%] top-[23%] size-[6%] rounded-full bg-[#718c70]" />
              </div>

              <div className="flex items-end justify-between gap-4">
                <div>
                  <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#f4ce78]">
                    The CaterPro table
                  </p>
                  <p className="display-heading mt-2 text-3xl sm:text-4xl">
                    Made for gathering
                  </p>
                </div>
                <span className="mb-1 grid size-10 shrink-0 place-items-center rounded-full bg-[#f4ce78] text-[#193d32]">
                  <ArrowDown aria-hidden="true" className="size-4" />
                </span>
              </div>
            </div>
          </div>
          <div className="absolute -bottom-5 -left-3 rounded-2xl border border-border/75 bg-card px-4 py-3 shadow-lg sm:-left-7 sm:px-5">
            <p className="text-xs font-medium text-muted-foreground">For the moments</p>
            <p className="mt-1 text-sm font-semibold text-foreground">worth bringing people together</p>
          </div>
        </div>
      </section>

      <section className="border-y border-border/70 bg-card/60">
        <div className="site-container grid gap-5 py-8 text-center sm:grid-cols-3 sm:gap-8 sm:py-10">
          <p className="text-sm font-medium text-foreground/80">A clearer way to plan your menu</p>
          <p className="text-sm font-medium text-foreground/80">Options for gatherings big and small</p>
          <p className="text-sm font-medium text-foreground/80">Catering teams, all in one place</p>
        </div>
      </section>

      <Suspense
        fallback={
          <section className="site-container py-20 sm:py-24" aria-label="Featured packages loading">
            <div className="h-9 w-64 animate-pulse rounded-lg bg-muted" />
            <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((item) => (
                <div className="h-80 animate-pulse rounded-3xl bg-muted" key={item} />
              ))}
            </div>
          </section>
        }
      >
        <FeaturedPackages />
      </Suspense>

      <HowItWorks />

      <Suspense
        fallback={
          <section className="site-container py-20 sm:py-24" aria-label="Popular categories loading">
            <div className="h-9 w-72 animate-pulse rounded-lg bg-muted" />
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((item) => (
                <div className="h-56 animate-pulse rounded-[1.5rem] bg-muted" key={item} />
              ))}
            </div>
          </section>
        }
      >
        <PopularCategories />
      </Suspense>

      <WhyChooseCaterPro />

      <Suspense
        fallback={
          <section className="site-container py-20 sm:py-24" aria-label="Customer testimonials loading">
            <div className="mx-auto h-9 w-72 animate-pulse rounded-lg bg-muted" />
            <div className="mt-11 grid gap-5 md:grid-cols-3">
              {[1, 2, 3].map((item) => (
                <div className="h-60 animate-pulse rounded-[1.5rem] bg-muted" key={item} />
              ))}
            </div>
          </section>
        }
      >
        <CustomerTestimonials />
      </Suspense>

      <PartnerCta />
    </div>
  );
}
