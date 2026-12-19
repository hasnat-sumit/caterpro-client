"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { CalendarDays, ChefHat, ChevronRight, ClipboardList, LayoutDashboard, LogOut, Package, ReceiptText, Tags, UserRound, Users, UtensilsCrossed } from "lucide-react";
import { authClient } from "@/lib/auth-client";

export type DashboardRole = "customer" | "catering_manager" | "admin";

const roleLabel: Record<DashboardRole, string> = {
  customer: "Customer",
  catering_manager: "Catering manager",
  admin: "Administrator",
};

function getSessionRole(session: ReturnType<typeof authClient.useSession>["data"]) {
  if (!session) return undefined;
  return (session.user as typeof session.user & { role?: unknown }).role;
}

export function DashboardShell({
  expectedRole,
  children,
}: {
  expectedRole: DashboardRole;
  children: ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session, isPending } = authClient.useSession();
  const [signOutError, setSignOutError] = useState("");
  const role = getSessionRole(session);

  useEffect(() => {
    if (isPending) return;
    if (!session) {
      router.replace(`/login?callbackURL=${encodeURIComponent(pathname)}`);
    } else if (role !== expectedRole) {
      router.replace("/unauthorized");
    }
  }, [expectedRole, isPending, pathname, role, router, session]);

  async function signOut() {
    setSignOutError("");
    const result = await authClient.signOut();
    if (result.error) {
      setSignOutError(result.error.message || "Could not sign out. Please try again.");
      return;
    }
    router.replace("/");
    router.refresh();
  }

  if (isPending || !session || role !== expectedRole) {
    return (
      <div aria-busy="true" className="site-container flex min-h-[55vh] items-center py-12">
        <div className="h-44 w-full animate-pulse rounded-3xl bg-muted" />
        <span className="sr-only">Checking dashboard access…</span>
      </div>
    );
  }

  const user = session.user;
  const dashboardPath = expectedRole === "catering_manager"
    ? "/dashboard/manager"
    : expectedRole === "admin"
      ? "/dashboard/admin"
      : "/dashboard/customer";
  const dashboardLinks = expectedRole === "catering_manager"
    ? [
        { href: "/dashboard/manager", label: "Overview", icon: LayoutDashboard },
        { href: "/dashboard/manager/bookings", label: "Booking requests", icon: ChevronRight },
        { href: "/dashboard/manager/events", label: "Events", icon: CalendarDays },
        { href: "/dashboard/manager/packages", label: "Catering packages", icon: Package },
        { href: "/dashboard/manager/transactions", label: "Payments", icon: ReceiptText },
        { href: "/dashboard/manager/profile", label: "Business profile", icon: UserRound },
      ]
    : expectedRole === "customer"
      ? [
          { href: "/dashboard/customer", label: "Overview", icon: LayoutDashboard },
          { href: "/dashboard/customer/bookings", label: "My bookings", icon: ClipboardList },
          { href: "/dashboard/customer/packages", label: "Browse packages", icon: UtensilsCrossed },
          { href: "/dashboard/customer/transactions", label: "Payments", icon: ReceiptText },
          { href: "/dashboard/customer/profile", label: "My profile", icon: UserRound },
        ]
      : [
          { href: "/dashboard/admin", label: "Overview", icon: LayoutDashboard },
          { href: "/dashboard/admin/managers", label: "Managers", icon: Users },
          { href: "/dashboard/admin/customers", label: "Customers", icon: UserRound },
          { href: "/dashboard/admin/packages", label: "Packages", icon: Package },
          { href: "/dashboard/admin/bookings", label: "Bookings", icon: ClipboardList },
          { href: "/dashboard/admin/transactions", label: "Transactions", icon: ReceiptText },
          { href: "/dashboard/admin/categories", label: "Categories", icon: Tags },
        ];

  return (
    <div className="min-h-[70vh] bg-muted/35">
      <aside className="mx-auto w-[calc(100%-2.5rem)] max-w-[76rem] pt-5 lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:mx-0 lg:w-64 lg:max-w-none lg:flex lg:flex-col lg:overflow-y-auto lg:border-r lg:border-border lg:bg-background lg:px-5 lg:py-7">
        <Link className="hidden items-center gap-2.5 px-2 lg:flex" href="/">
          <span className="grid size-10 place-items-center rounded-2xl bg-primary text-primary-foreground">
            <ChefHat aria-hidden="true" className="size-5" />
          </span>
          <span className="text-xl font-semibold tracking-[-0.06em]">CaterPro</span>
        </Link>
        <div className="mt-2 rounded-2xl border border-border bg-background p-3 lg:mt-10 lg:border-0 lg:bg-transparent lg:p-0">
          <p className="hidden px-3 pb-3 text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground lg:block">
            {roleLabel[expectedRole]}
          </p>
          <nav aria-label="Dashboard navigation" className="flex gap-2 overflow-x-auto lg:flex-col">
            {dashboardLinks.map(({ href, label, icon: Icon }) => {
              const active = pathname === href;
              return (
                <Link
                  aria-current={active ? "page" : undefined}
                  className={`inline-flex min-h-10 shrink-0 items-center gap-2 rounded-xl px-3 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring lg:w-full ${active ? "bg-primary text-primary-foreground" : "text-foreground/70 hover:bg-muted hover:text-foreground"}`}
                  href={href}
                  key={href}
                >
                  <Icon aria-hidden="true" className="size-4" />
                  {label}
                </Link>
              );
            })}
          </nav>
        </div>
        <Link className="mt-3 inline-flex min-h-10 items-center rounded-xl px-3 text-sm font-medium text-muted-foreground transition hover:bg-muted hover:text-foreground lg:mt-auto" href={dashboardPath}>
          <span className="mr-2">←</span> Back to overview
        </Link>
      </aside>

      <div className="min-w-0 lg:ml-64">
        <header className="border-b border-border bg-background/90">
          <div className="site-container flex min-h-16 items-center justify-between gap-4 py-3">
            <div>
              <p className="text-xs font-medium text-muted-foreground">{roleLabel[expectedRole]} workspace</p>
              <p className="mt-0.5 text-sm font-semibold">{user.name || user.email}</p>
            </div>
            <div className="flex items-center gap-3">
              {user.image ? (
                // Profile images come from the Better Auth user profile.
                // eslint-disable-next-line @next/next/no-img-element
                <img alt="" className="size-9 rounded-full border border-border object-cover" src={user.image} />
              ) : (
                <span aria-hidden="true" className="grid size-9 place-items-center rounded-full bg-secondary text-sm font-semibold text-primary">
                  {(user.name || user.email).slice(0, 1).toUpperCase()}
                </span>
              )}
              <button
                className="inline-flex min-h-9 items-center gap-2 rounded-full border border-border bg-card px-3 text-xs font-semibold transition hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                onClick={() => void signOut()}
                type="button"
              >
                <LogOut aria-hidden="true" className="size-3.5" />
                <span className="hidden sm:inline">Sign out</span>
              </button>
            </div>
          </div>
        </header>
        {signOutError && <p className="site-container py-2 text-right text-sm text-destructive" role="alert">{signOutError}</p>}
        <div className="site-container py-8 sm:py-10">{children}</div>
      </div>
    </div>
  );
}
