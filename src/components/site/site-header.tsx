import Link from "next/link";
import { ChefHat, ChevronDown } from "lucide-react";

const navigation = [
  { href: "/", label: "Home" },
  { href: "/packages", label: "Catering services" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

const linkStyle =
  "text-sm font-medium text-foreground/75 transition-colors hover:text-primary focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/75 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/85">
      <div className="site-container flex h-[4.5rem] items-center justify-between gap-6">
        <Link
          href="/"
          aria-label="CaterPro home"
          className="group inline-flex shrink-0 items-center gap-2.5 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
        >
          <span className="grid size-10 place-items-center rounded-2xl bg-primary text-primary-foreground transition-transform group-hover:-rotate-3">
            <ChefHat aria-hidden="true" className="size-5" strokeWidth={1.8} />
          </span>
          <span className="text-[1.35rem] font-semibold tracking-[-0.06em] text-foreground">
            Cater<span className="text-primary">Pro</span>
          </span>
        </Link>

        <nav aria-label="Main navigation" className="hidden items-center gap-8 md:flex">
          {navigation.map((item) => (
            <Link className={linkStyle} href={item.href} key={item.href}>
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-5 md:flex">
          <Link className={linkStyle} href="/login">
            Log in
          </Link>
          <Link
            className="inline-flex min-h-10 items-center justify-center rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm transition hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
            href="/register"
          >
            Get started
          </Link>
        </div>

        <details className="mobile-nav group relative md:hidden">
          <summary
            aria-label="Toggle navigation menu"
            className="flex size-11 cursor-pointer list-none items-center justify-center gap-1 rounded-xl border border-border bg-card text-foreground shadow-sm outline-none transition hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden"
          >
            <span className="sr-only">Menu</span>
            <ChevronDown
              aria-hidden="true"
              className="mobile-nav-chevron size-5 transition-transform"
            />
          </summary>
          <nav
            aria-label="Mobile navigation"
            className="absolute right-0 top-[calc(100%+0.75rem)] flex w-[min(19rem,calc(100vw-2.5rem))] flex-col gap-1 rounded-2xl border border-border bg-card p-3 shadow-xl"
          >
            {navigation.map((item) => (
              <Link
                className="rounded-xl px-3 py-2.5 text-sm font-medium text-foreground transition hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
                href={item.href}
                key={item.href}
              >
                {item.label}
              </Link>
            ))}
            <div className="my-1 border-t border-border" />
            <Link
              className="rounded-xl px-3 py-2.5 text-sm font-medium text-foreground transition hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
              href="/login"
            >
              Log in
            </Link>
            <Link
              className="rounded-xl bg-primary px-3 py-2.5 text-center text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              href="/register"
            >
              Get started
            </Link>
          </nav>
        </details>
      </div>
    </header>
  );
}
