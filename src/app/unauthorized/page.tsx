import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Access restricted",
  description: "This CaterPro page is not available for your account.",
};

export default function UnauthorizedPage() {
  return (
    <section className="site-container flex min-h-[55vh] flex-col items-start justify-center py-20">
      <p className="text-xs font-semibold uppercase tracking-[0.17em] text-primary">Access restricted</p>
      <h1 className="display-heading mt-4 max-w-xl text-4xl leading-tight sm:text-5xl">
        This workspace is for a different account role.
      </h1>
      <p className="mt-4 max-w-lg leading-7 text-muted-foreground">
        Your account does not have permission to open this dashboard. Contact an administrator if you believe your role should be updated.
      </p>
      <Link className="mt-8 inline-flex min-h-11 items-center rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring" href="/">
        Return to CaterPro
      </Link>
    </section>
  );
}
