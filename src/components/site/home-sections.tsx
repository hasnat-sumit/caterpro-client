import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  CalendarCheck,
  ChefHat,
  CreditCard,
  HandCoins,
  HeartHandshake,
  ListChecks,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  UtensilsCrossed,
} from "lucide-react";
import { getCategories, getTestimonials, type CateringCategory } from "@/lib/catalog";
import { Reveal } from "@/components/site/reveal";

const steps = [
  {
    icon: Search,
    title: "Browse the menu",
    description: "Explore published catering packages by cuisine, event type, budget, and guest count.",
  },
  {
    icon: CalendarCheck,
    title: "Book your date",
    description: "Share your event date, location, and number of guests in a quick request.",
  },
  {
    icon: ChefHat,
    title: "The team prepares",
    description: "Your catering partner confirms, plans the menu, and brings everything together on the day.",
  },
  {
    icon: CreditCard,
    title: "Pay after service",
    description: "Once your event is completed, pay securely online through SSLCommerz.",
  },
];

const fallbackCategories: CateringCategory[] = [
  { _id: "wedding", name: "Wedding Catering", slug: "wedding", description: "Celebration menus for your big day, from welcome bites to dessert." },
  { _id: "corporate", name: "Corporate Events", slug: "corporate", description: "Polished catering for meetings, launches, and team celebrations." },
  { _id: "birthday", name: "Birthday Parties", slug: "birthday", description: "Fun, crowd-pleasing spreads for milestones big and small." },
  { _id: "outdoor", name: "Outdoor Events", slug: "outdoor", description: "Fresh, easy-to-serve menus built for picnics and open-air gatherings." },
  { _id: "family", name: "Family Gatherings", slug: "family", description: "Comforting shared dishes for reunions and time with loved ones." },
];

const benefits = [
  {
    icon: HandCoins,
    title: "Pay only after your event",
    description: "No upfront payment. You settle the bill after the catering service has been completed.",
  },
  {
    icon: ShieldCheck,
    title: "Verified catering partners",
    description: "Every package is listed by a catering manager and reviewed by the CaterPro team.",
  },
  {
    icon: ListChecks,
    title: "Transparent per-guest pricing",
    description: "See the price per guest and minimum group size before you send a booking request.",
  },
  {
    icon: UtensilsCrossed,
    title: "Menus for every occasion",
    description: "From appetizers to desserts, browse full menu details and photos before deciding.",
  },
  {
    icon: Star,
    title: "Reviews from real customers",
    description: "Read feedback from customers who have completed an event with a catering partner.",
  },
];

const fallbackTestimonials = [
  {
    customerName: "Nusrat A.",
    rating: 5,
    comment: "Planning our wedding catering felt simple from the first message to the last plate. The menu matched everything we hoped for.",
    packageName: "Wedding celebration menu",
  },
  {
    customerName: "Tanvir H.",
    rating: 5,
    comment: "We booked for a company event and the pay-after-completion process gave us real peace of mind.",
    packageName: "Corporate lunch package",
  },
  {
    customerName: "Farhana K.",
    rating: 4,
    comment: "Clear pricing, quick confirmation, and a team that genuinely cared about feeding our guests well.",
    packageName: "Family gathering menu",
  },
];

export function HowItWorks() {
  return (
    <section className="bg-card/60 py-20 sm:py-24">
      <div className="site-container">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.17em] text-primary">How CaterPro works</p>
          <h2 className="display-heading mt-3 text-4xl leading-tight sm:text-5xl">From idea to table in four easy steps.</h2>
          <p className="mt-4 leading-7 text-muted-foreground">
            A clear path from choosing a menu to paying after the event is done.
          </p>
        </Reveal>
        <ol className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, index) => (
            <Reveal delay={index * 0.08} key={step.title}>
              <li className="relative h-full rounded-[1.5rem] border border-border bg-background p-6 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="grid size-12 place-items-center rounded-2xl bg-secondary text-primary">
                    <step.icon aria-hidden="true" className="size-5" />
                  </span>
                  <span className="display-heading text-4xl text-primary/25">0{index + 1}</span>
                </div>
                <h3 className="display-heading mt-5 text-2xl">{step.title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{step.description}</p>
              </li>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}

export async function PopularCategories() {
  let categories = fallbackCategories;
  let usingFallback = true;
  try {
    const result = await getCategories();
    if (result.categories.length > 0) {
      categories = result.categories.slice(0, 5);
      usingFallback = false;
    }
  } catch {
    // Keep curated fallback categories if the catalog API is unavailable.
  }

  return (
    <section className="site-container py-20 sm:py-24">
      <Reveal className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.17em] text-primary">Popular categories</p>
          <h2 className="display-heading mt-3 text-4xl leading-tight sm:text-5xl">Catering for every kind of gathering.</h2>
          <p className="mt-3 max-w-xl leading-7 text-muted-foreground">
            Find menus shaped around the occasion, whether it is an intimate dinner or a full celebration.
          </p>
        </div>
        <Link
          className="inline-flex min-h-11 items-center gap-2 self-start rounded-full border border-border bg-card px-5 text-sm font-semibold transition hover:border-primary/35 hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring sm:self-auto"
          href="/packages"
        >
          Browse all services
          <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      </Reveal>
      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((category, index) => {
          const href = usingFallback
            ? "/packages"
            : `/packages?categoryId=${encodeURIComponent(category._id)}`;
          return (
            <Reveal delay={index * 0.06} key={category._id}>
              <Link
                className={`group flex h-full flex-col rounded-[1.5rem] border border-border p-6 shadow-sm transition hover:-translate-y-1 hover:border-primary/30 hover:shadow-xl hover:shadow-primary/5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring ${
                  index === 0 ? "bg-[#193d32] text-white sm:col-span-2 lg:col-span-1" : "bg-card"
                }`}
                href={href}
              >
                <span className={`grid size-11 place-items-center rounded-2xl ${index === 0 ? "bg-white/10 text-[#f4ce78]" : "bg-secondary text-primary"}`}>
                  <UtensilsCrossed aria-hidden="true" className="size-5" />
                </span>
                <h3 className="display-heading mt-5 text-2xl">{category.name}</h3>
                <p className={`mt-2 flex-1 text-sm leading-6 ${index === 0 ? "text-white/70" : "text-muted-foreground"}`}>
                  {category.description || "Explore curated menus for this occasion."}
                </p>
                <span className={`mt-5 inline-flex items-center gap-2 text-sm font-semibold ${index === 0 ? "text-[#f4ce78]" : "text-primary"}`}>
                  View packages
                  <ArrowRight aria-hidden="true" className="size-4 transition group-hover:translate-x-1" />
                </span>
              </Link>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}

export function WhyChooseCaterPro() {
  return (
    <section className="bg-[#193d32] py-20 text-white sm:py-24">
      <div className="site-container grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-start lg:gap-16">
        <Reveal>
          <p className="text-xs font-semibold uppercase tracking-[0.17em] text-[#f4ce78]">Why choose CaterPro</p>
          <h2 className="display-heading mt-3 text-4xl leading-tight sm:text-5xl">
            Catering made clear, fair, and celebratory.
          </h2>
          <p className="mt-5 max-w-lg leading-7 text-white/70">
            CaterPro brings customers and catering teams together with transparent menus,
            simple requests, and a payment process that works in your favour.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm text-white/85">
              <BadgeCheck aria-hidden="true" className="size-4 text-[#f4ce78]" />
              Verified partners
            </span>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm text-white/85">
              <HeartHandshake aria-hidden="true" className="size-4 text-[#f4ce78]" />
              Pay after service
            </span>
          </div>
        </Reveal>
        <ul className="grid gap-4">
          {benefits.map((benefit, index) => (
            <Reveal delay={index * 0.06} key={benefit.title}>
              <li className="flex gap-4 rounded-2xl border border-white/10 bg-white/[0.06] p-5">
                <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-[#f4ce78] text-[#193d32]">
                  <benefit.icon aria-hidden="true" className="size-5" />
                </span>
                <div>
                  <h3 className="text-base font-semibold text-white">{benefit.title}</h3>
                  <p className="mt-1 text-sm leading-6 text-white/70">{benefit.description}</p>
                </div>
              </li>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}

export async function CustomerTestimonials() {
  const fetched = await getTestimonials();
  const testimonials = fetched.length > 0 ? fetched : fallbackTestimonials;

  return (
    <section className="site-container py-20 sm:py-24">
      <Reveal className="mx-auto max-w-2xl text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.17em] text-primary">Testimonials</p>
        <h2 className="display-heading mt-3 text-4xl leading-tight sm:text-5xl">Kind words from the table.</h2>
        <p className="mt-4 leading-7 text-muted-foreground">
          Real feedback from customers who have celebrated with a CaterPro catering partner.
        </p>
      </Reveal>
      <div className="mt-11 grid gap-5 md:grid-cols-3">
        {testimonials.slice(0, 3).map((testimonial, index) => (
          <Reveal delay={index * 0.08} key={`${testimonial.customerName}-${index}`}>
            <figure className="flex h-full flex-col rounded-[1.5rem] border border-border bg-card p-6 shadow-sm">
              <div aria-label={`${testimonial.rating} out of 5 stars`} className="flex gap-0.5 text-primary">
                {Array.from({ length: 5 }).map((_, starIndex) => (
                  <Star
                    aria-hidden="true"
                    className="size-4"
                    fill={starIndex < testimonial.rating ? "currentColor" : "none"}
                    key={starIndex}
                  />
                ))}
              </div>
              <blockquote className="mt-4 flex-1 text-sm leading-7 text-foreground/85">
                “{testimonial.comment}”
              </blockquote>
              <figcaption className="mt-6 border-t border-border pt-4">
                <p className="font-semibold text-foreground">{testimonial.customerName}</p>
                {testimonial.packageName ? (
                  <p className="mt-0.5 text-xs text-muted-foreground">{testimonial.packageName}</p>
                ) : null}
              </figcaption>
            </figure>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

export function PartnerCta() {
  return (
    <section className="site-container pb-4 pt-4 sm:pb-8">
      <Reveal>
        <div className="relative overflow-hidden rounded-[2rem] bg-secondary px-6 py-12 text-center sm:px-12 sm:py-16">
          <div aria-hidden="true" className="absolute -right-10 -top-14 size-48 rounded-full bg-primary/10 blur-2xl" />
          <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-primary text-primary-foreground">
            <Sparkles aria-hidden="true" className="size-5" />
          </span>
          <h2 className="display-heading mx-auto mt-5 max-w-2xl text-4xl leading-tight sm:text-5xl">
            Ready to plan a gathering people will remember?
          </h2>
          <p className="mx-auto mt-4 max-w-xl leading-7 text-muted-foreground">
            Browse menus for your next event or join CaterPro as a catering partner and share your food with more guests.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/10 transition hover:-translate-y-0.5 hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
              href="/packages"
            >
              Explore catering services
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
            <Link
              className="inline-flex min-h-12 items-center justify-center rounded-full border border-border bg-card px-6 text-sm font-semibold text-foreground transition hover:border-primary/30 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
              href="/register"
            >
              Become a catering partner
            </Link>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
