import Link from "next/link";
import { Camera, ChefHat } from "lucide-react";

const footerLinks = [
  { href: "/packages", label: "Catering services" },
  { href: "/about", label: "About CaterPro" },
  { href: "/contact", label: "Contact" },
  { href: "/login", label: "Log in" },
];

export function SiteFooter() {
  return (
    <footer className="mt-20 bg-[#193d32] text-white">
      <div className="site-container grid gap-12 py-14 md:grid-cols-[1.2fr_0.8fr_1fr] md:gap-10 md:py-16">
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
            Good food brings people together. We make finding the right catering
            for your gathering feel easy.
          </p>
          <div className="mt-6 flex items-center gap-3">
            <a
              aria-label="Instagram"
              className="grid size-10 place-items-center rounded-full border border-white/20 text-white/80 transition hover:border-[#f4ce78] hover:text-[#f4ce78] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              href="https://www.instagram.com/"
              rel="noreferrer"
              target="_blank"
            >
              <Camera aria-hidden="true" className="size-4" />
            </a>
            <a
              aria-label="Facebook"
              className="grid size-10 place-items-center rounded-full border border-white/20 text-white/80 transition hover:border-[#f4ce78] hover:text-[#f4ce78] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              href="https://www.facebook.com/"
              rel="noreferrer"
              target="_blank"
            >
              <span aria-hidden="true" className="text-sm font-semibold">f</span>
            </a>
          </div>
        </div>

        <div>
          <h2 className="text-sm font-semibold tracking-wide text-white">Explore</h2>
          <ul className="mt-4 space-y-3">
            {footerLinks.map((link) => (
              <li key={link.href}>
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
          <h2 className="text-sm font-semibold tracking-wide text-white">
            A little note from us
          </h2>
          <p className="mt-4 text-sm leading-6 text-white/70">
            We&apos;re preparing updates for hosts and local catering teams.
            Newsletter sign-up will be available soon.
          </p>
          <form className="mt-5 flex max-w-sm gap-2" aria-label="Newsletter sign-up coming soon">
            <label className="sr-only" htmlFor="newsletter-email">
              Email address
            </label>
            <input
              className="min-w-0 flex-1 rounded-full border border-white/20 bg-white/5 px-4 py-2.5 text-sm text-white placeholder:text-white/50 disabled:cursor-not-allowed"
              disabled
              id="newsletter-email"
              placeholder="Email updates coming soon"
              type="email"
            />
            <button
              aria-label="Newsletter sign-up coming soon"
              className="grid size-11 shrink-0 place-items-center rounded-full bg-[#f4ce78] text-[#193d32] disabled:cursor-not-allowed disabled:opacity-65"
              disabled
              type="button"
            >
              <span aria-hidden="true" className="text-lg leading-none">→</span>
            </button>
          </form>
        </div>
      </div>
      <div className="border-t border-white/15">
        <div className="site-container flex flex-col gap-2 py-5 text-xs text-white/60 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} CaterPro. All rights reserved.</p>
          <p>Made for memorable gatherings.</p>
        </div>
      </div>
    </footer>
  );
}
