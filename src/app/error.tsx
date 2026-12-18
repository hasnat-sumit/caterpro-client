"use client";

import Link from "next/link";

export default function Error({ retry }: { error: unknown; retry: () => void }) {
  return (
    <section className="site-container flex min-h-[55vh] flex-col items-start justify-center py-20">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
        A small hiccup
      </p>
      <h1 className="display-heading mt-4 max-w-xl text-4xl leading-tight sm:text-5xl">
        This page needs another moment.
      </h1>
      <p className="mt-4 max-w-lg leading-7 text-muted-foreground">
        Something went wrong while loading this part of CaterPro. You can try
        again or head back to the home page.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <button
          className="inline-flex min-h-11 items-center justify-center rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
          onClick={retry}
          type="button"
        >
          Try again
        </button>
        <Link
          className="inline-flex min-h-11 items-center justify-center rounded-full border border-border px-5 text-sm font-semibold transition hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
          href="/"
        >
          Go home
        </Link>
      </div>
    </section>
  );
}
