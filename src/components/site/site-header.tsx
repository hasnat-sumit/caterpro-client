"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChefHat, ChevronDown } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { NotificationBell } from "@/components/site/notification-bell";

const navigation = [
  { href: "/", label: "Home" },
  { href: "/packages", label: "Catering services" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
];

const linkStyle =
  "text-sm font-medium text-foreground/75 transition-colors hover:text-primary focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring";

export function SiteHeader() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [authError, setAuthError] = useState("");
  const user = session?.user;
  const role = user
    ? (user as typeof user & { role?: unknown }).role
    : undefined;
  const dashboardHref = role === "admin"
    ? "/dashboard/admin"
    : role === "catering_manager"
      ? "/dashboard/manager"
      : "/dashboard/customer/bookings";

  async function signOut() {
    setAuthError("");
    try {
      const result = await authClient.signOut();
      if (result.error) {
        setAuthError(result.error.message || "Could not sign out. Please try again.");
        return;
      }
      router.replace("/");
      router.refresh();
    } catch {
      setAuthError("Could not sign out. Please try again.");
    }
  }

  function accountLinks(isMobile = false) {
    if (user) {
      const avatar = user.image ? (
        // Profile images come from the Better Auth user profile.
        // eslint-disable-next-line @next/next/no-img-element
        <img alt="" className="size-9 rounded-full border border-border object-cover" src={user.image} />
      ) : (
        <span aria-hidden="true" className="grid size-9 place-items-center rounded-full bg-secondary text-sm font-semibold text-primary">
          {(user.name || user.email).slice(0, 1).toUpperCase()}
        </span>
      );

      if (isMobile) {
        return (
          <>
            <div className="flex items-center gap-3 px-3 py-2">
              {avatar}
              <span className="min-w-0 truncate text-sm font-medium text-foreground">{user.name || user.email}</span>
            </div>
            <Link className="rounded-xl px-3 py-2.5 text-sm font-medium text-foreground transition hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring" href={dashboardHref}>
              Dashboard
            </Link>
            <button
              className="rounded-xl px-3 py-2.5 text-left text-sm font-medium text-foreground transition hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-60"
              disabled={isPending}
              onClick={() => void signOut()}
              type="button"
            >
              Sign out
            </button>
          </>
        );
      }

      return (
        <details className="group relative">
          <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-full border border-border bg-card py-1 pl-1 pr-3 outline-none transition hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
            {avatar}
            <span className="max-w-32 truncate text-sm font-medium text-foreground">{user.name || user.email}</span>
            <ChevronDown aria-hidden="true" className="size-3.5 text-muted-foreground transition-transform group-open:rotate-180" />
          </summary>
          <div className="absolute right-0 top-[calc(100%+0.6rem)] z-50 flex w-56 flex-col rounded-2xl border border-border bg-card p-2 shadow-xl">
            <p className="truncate px-3 py-2 text-xs text-muted-foreground">{user.email}</p>
            <Link className="rounded-xl px-3 py-2.5 text-sm font-medium text-foreground transition hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring" href={dashboardHref}>
              Dashboard
            </Link>
            <button
              className="rounded-xl px-3 py-2.5 text-left text-sm font-medium text-foreground transition hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-60"
              disabled={isPending}
              onClick={() => void signOut()}
              type="button"
            >
              Sign out
            </button>
          </div>
        </details>
      );
    }

    return (
      <>
        <Link
          className={isMobile
            ? "rounded-xl px-3 py-2.5 text-sm font-medium text-foreground transition hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
            : linkStyle}
          href="/login"
        >
          Log in
        </Link>
        <Link
          className={isMobile
            ? "rounded-xl bg-primary px-3 py-2.5 text-center text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            : "inline-flex min-h-10 items-center justify-center rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm transition hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"}
          href="/register"
        >
          Get started
        </Link>
      </>
    );
  }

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

        <div className="hidden items-center gap-3 md:flex">
          <NotificationBell />
          {accountLinks()}
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <NotificationBell />
          <details className="mobile-nav group relative">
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
              <div className="flex flex-col gap-1">{accountLinks(true)}</div>
            </nav>
          </details>
        </div>
      </div>
      {authError && (
        <p className="site-container pb-2 text-right text-xs text-destructive" role="alert">
          {authError}
        </p>
      )}
    </header>
  );
}
