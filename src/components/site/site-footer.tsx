"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { Camera, ChefHat, Mail, MapPin, Phone, Send } from "lucide-react";
import { toast } from "sonner";

const quickLinks = [
  { href: "/", label: "Home" },
  { href: "/packages", label: "Catering services" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
];

const serviceLinks = [
  { href: "/packages", label: "Wedding catering" },
  { href: "/packages", label: "Corporate catering" },
  { href: "/packages", label: "Birthday catering" },
  { href: "/packages", label: "Outdoor events" },
  { href: "/packages", label: "Family gatherings" },
];

function XLogo({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" className={className} fill="currentColor" viewBox="0 0 24 24">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

function FacebookLogo({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" className={className} fill="currentColor" viewBox="0 0 24 24">
      <path d="M24 12.073C24 5.405 18.627 0 12 0S0 5.405 0 12.073C0 18.1 4.388 23.094 10.125 24v-8.437H7.078v-3.49h3.047V9.413c0-3.026 1.792-4.697 4.533-4.697 1.312 0 2.686.236 2.686.236v2.971H15.83c-1.491 0-1.956.93-1.956 1.886v2.264h3.328l-.532 3.49h-2.796V24C19.612 23.094 24 18.1 24 12.073z" />
    </svg>
  );
}

export function SiteFooter() {
  const [year, setYear] = useState<number | null>(null);
  const [email, setEmail] = useState("");

  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  function subscribe(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) {
      toast.error("Enter a valid email address to subscribe.");
      return;
    }
    toast.success("You’re subscribed to CaterPro updates.");
    setEmail("");
  }

  return (
    <footer className="mt-20 bg-[#193d32] text-white">
      <div className="site-container grid gap-12 py-14 md:grid-cols-2 lg:grid-cols-[1.25fr_0.7fr_0.8fr_1.15fr] md:gap-10 md:py-16">
        <div>
          <Link
            href="/"
            aria-label="CaterPro home"
            className="inline-flex items-center gap-2.5 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
          >
            <span className="grid size-10 place-items-center rounded-2xl bg-white/10 text-[#f4ce78]">
              <ChefHat aria-hidden="true" className="size-5" strokeWidth={1.8} />
            </span>
            <span className="text-xl font-semibold tracking-[-0.06em]">
              Cater<span className="text-[#f4ce78]">Pro</span>
            </span>
          </Link>
          <p className="mt-5 max-w-sm text-sm leading-6 text-white/70">
            Good food brings people together. CaterPro makes finding the right
            catering for your gathering feel simple and enjoyable.
          </p>
          <div className="mt-6 flex items-center gap-3">
            <a
              aria-label="CaterPro on X"
              className="grid size-10 place-items-center rounded-full border border-white/20 text-white/80 transition hover:border-[#f4ce78] hover:text-[#f4ce78] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              href="https://x.com/"
              rel="noreferrer"
              target="_blank"
            >
              <XLogo className="size-4" />
            </a>
            <a
              aria-label="CaterPro on Instagram"
              className="grid size-10 place-items-center rounded-full border border-white/20 text-white/80 transition hover:border-[#f4ce78] hover:text-[#f4ce78] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              href="https://www.instagram.com/"
              rel="noreferrer"
              target="_blank"
            >
              <Camera aria-hidden="true" className="size-4" />
            </a>
            <a
              aria-label="CaterPro on Facebook"
              className="grid size-10 place-items-center rounded-full border border-white/20 text-white/80 transition hover:border-[#f4ce78] hover:text-[#f4ce78] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              href="https://www.facebook.com/"
              rel="noreferrer"
              target="_blank"
            >
              <FacebookLogo className="size-4" />
            </a>
          </div>
        </div>

        <div>
          <h2 className="text-sm font-semibold tracking-wide text-white">Quick links</h2>
          <ul className="mt-4 space-y-3">
            {quickLinks.map((link) => (
              <li key={link.label}>
                <Link
                  className="text-sm text-white/70 transition hover:text-[#f4ce78] focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  href={link.href}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="text-sm font-semibold tracking-wide text-white">Services</h2>
          <ul className="mt-4 space-y-3">
            {serviceLinks.map((link) => (
              <li key={link.label}>
                <Link
                  className="text-sm text-white/70 transition hover:text-[#f4ce78] focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  href={link.href}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="text-sm font-semibold tracking-wide text-white">Stay in the loop</h2>
          <p className="mt-4 text-sm leading-6 text-white/70">
            Seasonal menus, planning tips, and new catering partners — straight to your inbox.
          </p>
          <form className="mt-5 flex max-w-sm gap-2" onSubmit={subscribe}>
            <label className="sr-only" htmlFor="newsletter-email">
              Email address
            </label>
            <input
              className="min-h-11 min-w-0 flex-1 rounded-full border border-white/20 bg-white/5 px-4 text-sm text-white outline-none placeholder:text-white/45 focus-visible:border-[#f4ce78]"
              id="newsletter-email"
              maxLength={254}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              required
              type="email"
              value={email}
            />
            <button
              aria-label="Subscribe to the CaterPro newsletter"
              className="grid size-11 shrink-0 place-items-center rounded-full bg-[#f4ce78] text-[#193d32] transition hover:bg-[#f7d98f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              type="submit"
            >
              <Send aria-hidden="true" className="size-4" />
            </button>
          </form>
          <ul className="mt-6 space-y-2 text-sm text-white/70">
            <li className="flex items-center gap-2">
              <Mail aria-hidden="true" className="size-4 shrink-0 text-[#f4ce78]" />
              <a className="hover:text-[#f4ce78]" href="mailto:hello@caterpro.com">hello@caterpro.com</a>
            </li>
            <li className="flex items-center gap-2">
              <Phone aria-hidden="true" className="size-4 shrink-0 text-[#f4ce78]" />
              <a className="hover:text-[#f4ce78]" href="tel:+8801700000000">+880 1700-000000</a>
            </li>
            <li className="flex items-center gap-2">
              <MapPin aria-hidden="true" className="size-4 shrink-0 text-[#f4ce78]" />
              <span>Dhaka, Bangladesh</span>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/15">
        <div className="site-container flex flex-col gap-2 py-5 text-xs text-white/60 sm:flex-row sm:items-center sm:justify-between">
          <p>© {year ?? "2026"} CaterPro. All rights reserved.</p>
          <p>Made for memorable gatherings.</p>
        </div>
      </div>
    </footer>
  );
}
