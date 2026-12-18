export default function Loading() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading page"
      className="site-container flex min-h-[55vh] flex-col justify-center py-16"
    >
      <div className="h-4 w-36 animate-pulse rounded-full bg-secondary" />
      <div className="mt-6 h-12 max-w-xl animate-pulse rounded-xl bg-muted sm:h-16" />
      <div className="mt-3 h-12 max-w-md animate-pulse rounded-xl bg-muted sm:h-16" />
      <div className="mt-6 h-5 max-w-lg animate-pulse rounded-full bg-muted" />
      <div className="mt-2 h-5 max-w-sm animate-pulse rounded-full bg-muted" />
      <span className="sr-only">Loading CaterPro…</span>
    </div>
  );
}
