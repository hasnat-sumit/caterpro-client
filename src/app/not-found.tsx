import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <section className="site-container flex min-h-[55vh] flex-col items-start justify-center py-20">
      <p className="display-heading text-8xl leading-none text-primary/20 sm:text-9xl">404</p>
      <h1 className="display-heading mt-4 text-4xl leading-tight sm:text-5xl">
        We can&apos;t find that page.
      </h1>
      <p className="mt-4 max-w-lg leading-7 text-muted-foreground">
        The page may have moved, or the link might be out of date. Let&apos;s get
        you back to the table.
      </p>
      <Link
        className="mt-8 inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
        href="/"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        Back to home
      </Link>
    </section>
  );
}
