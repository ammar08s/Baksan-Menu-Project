export default function MenuLoadingSkeleton() {
  return (
    <div role="status" aria-label="Menü yükleniyor">
      <span className="sr-only">Menü yükleniyor...</span>

      {/* Category nav skeleton */}
      <div className="border-y border-warm-border/80 bg-warm-ivory/95">
        <div className="mx-auto flex max-w-3xl gap-2 overflow-hidden px-4 py-2.5 sm:px-6">
          <div className="h-10 w-20 shrink-0 animate-pulse rounded-full bg-warm-border/60" />
          <div className="h-10 w-24 shrink-0 animate-pulse rounded-full bg-warm-border/50" />
          <div className="h-10 w-28 shrink-0 animate-pulse rounded-full bg-warm-border/50" />
        </div>
      </div>

      {/* Product grid skeleton */}
      <div className="mx-auto max-w-3xl px-4 pb-12 pt-8 sm:px-6">
        <div className="mb-4 space-y-2">
          <div className="h-2.5 w-20 animate-pulse rounded bg-warm-border/70" />
          <div className="h-7 w-40 animate-pulse rounded bg-warm-border/60" />
        </div>

        <div className="grid grid-cols-1 gap-3 min-[361px]:grid-cols-2">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="overflow-hidden rounded-2xl border border-warm-border bg-menu-card"
            >
              <div className="aspect-[1.42/1] animate-pulse bg-warm-border/45" />
              <div className="space-y-2.5 p-3.5">
                <div className="h-4 w-3/4 animate-pulse rounded bg-warm-border/60" />
                <div className="h-3 w-full animate-pulse rounded bg-warm-border/45" />
                <div className="h-3 w-2/3 animate-pulse rounded bg-warm-border/45" />
                <div className="h-4 w-1/3 animate-pulse rounded bg-warm-border/70" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
