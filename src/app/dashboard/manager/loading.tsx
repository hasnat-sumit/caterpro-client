export default function ManagerDashboardLoading() {
  return (
    <div aria-busy="true" className="site-container py-10">
      <div className="h-4 w-36 animate-pulse rounded-full bg-secondary" />
      <div className="mt-4 h-12 max-w-sm animate-pulse rounded-xl bg-muted" />
      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {[1, 2, 3, 4, 5].map((item) => <div className="h-36 animate-pulse rounded-2xl bg-muted" key={item} />)}
      </div>
      <span className="sr-only">Loading manager dashboard…</span>
    </div>
  );
}
