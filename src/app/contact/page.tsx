import type { Metadata } from "next";
import Link from "next/link";
import { Clock3, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { ContactForm } from "@/components/site/contact-form";

export const metadata: Metadata = {
  title: "Contact CaterPro",
  description: "Get in touch with the CaterPro team for help with bookings, payments, or catering partnerships.",
};

const contactDetails = [
  {
    icon: Mail,
    label: "Email us",
    value: "hello@caterpro.com",
    href: "mailto:hello@caterpro.com",
    description: "We reply within one business day.",
  },
  {
    icon: Phone,
    label: "Call us",
    value: "+880 1700-000000",
    href: "tel:+8801700000000",
    description: "Saturday–Thursday, 9:00 AM – 7:00 PM.",
  },
  {
    icon: MapPin,
    label: "Visit us",
    value: "Dhaka, Bangladesh",
    description: "Serving events across Dhaka and nearby areas.",
  },
  {
    icon: Clock3,
    label: "Support hours",
    value: "Sat–Thu · 9 AM – 7 PM",
    description: "Messages sent outside these hours are answered next business day.",
  },
];

const quickHelp = [
  {
    title: "Planning an event?",
    text: "Browse menus by category, compare per-guest prices, and send a booking request directly from any package page.",
    href: "/packages",
    cta: "Explore catering packages",
  },
  {
    title: "Manage an existing booking?",
    text: "Track your booking status, chat with your catering partner's details, cancel pending requests, and pay securely after completion.",
    href: "/dashboard/customer/bookings",
    cta: "Go to my bookings",
  },
  {
    title: "Want to list your catering business?",
    text: "Create a partner account to publish menus, manage incoming booking requests, and receive payments after completed events.",
    href: "/register",
    cta: "Become a catering partner",
  },
];

export default function ContactPage() {
  return (
    <div className="site-container py-12 sm:py-16">
      <div className="max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-[0.17em] text-primary">Contact CaterPro</p>
        <h1 className="display-heading mt-4 text-5xl leading-[1.03] sm:text-6xl">
          Let&apos;s make your next gathering easier.
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
          Questions about a menu, a booking, or becoming a catering partner? Reach out to our team or use the form below — we are happy to help.
        </p>
      </div>

      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {contactDetails.map((detail) => (
          <div className="rounded-2xl border border-border bg-card p-5 shadow-sm" key={detail.label}>
            <span className="grid size-10 place-items-center rounded-2xl bg-secondary text-primary">
              <detail.icon aria-hidden="true" className="size-5" />
            </span>
            <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-muted-foreground">{detail.label}</p>
            {detail.href ? (
              <a className="mt-1 block font-semibold text-foreground transition hover:text-primary focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring" href={detail.href}>
                {detail.value}
              </a>
            ) : (
              <p className="mt-1 font-semibold text-foreground">{detail.value}</p>
            )}
            <p className="mt-1 text-xs leading-5 text-muted-foreground">{detail.description}</p>
          </div>
        ))}
      </div>

      <div className="mt-12 grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
        <section className="rounded-[2rem] border border-border bg-card p-6 shadow-sm sm:p-8" aria-labelledby="contact-form-heading">
          <div className="flex items-center gap-3">
            <span className="grid size-11 place-items-center rounded-2xl bg-primary text-primary-foreground">
              <MessageCircle aria-hidden="true" className="size-5" />
            </span>
            <div>
              <h2 className="display-heading text-3xl" id="contact-form-heading">Send us a message</h2>
              <p className="mt-1 text-sm text-muted-foreground">All fields are required.</p>
            </div>
          </div>
          <div className="mt-7">
            <ContactForm />
          </div>
        </section>

        <section aria-labelledby="quick-help-heading">
          <h2 className="display-heading text-3xl" id="quick-help-heading">Quick help</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Many questions can be answered right away from your dashboard or the catalog.
          </p>
          <ul className="mt-6 space-y-4">
            {quickHelp.map((item) => (
              <li className="rounded-2xl border border-border bg-card p-5 shadow-sm" key={item.title}>
                <h3 className="font-semibold text-foreground">{item.title}</h3>
                <p className="mt-1.5 text-sm leading-6 text-muted-foreground">{item.text}</p>
                <Link
                  className="mt-3 inline-flex min-h-10 items-center text-sm font-semibold text-primary transition hover:underline focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  href={item.href}
                >
                  {item.cta} →
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
