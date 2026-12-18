export default function PackagesLoading() {
  return (
    <section className="site-container py-14 sm:py-20" aria-label="Catering packages loading">
      <div className="h-4 w-32 animate-pulse rounded-full bg-secondary" />
      <div className="mt-5 h-12 max-w-lg animate-pulse rounded-xl bg-muted" />
      <div className="mt-3 h-5 max-w-xl animate-pulse rounded-full bg-muted" />
      <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3, 4, 5, 6].map((item) => (
          <div className="h-[26rem] animate-pulse rounded-3xl bg-muted" key={item} />
        ))}
      </div>
    </section>
  );
}
