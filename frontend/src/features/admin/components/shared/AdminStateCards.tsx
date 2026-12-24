import { Button } from "@/components/ui/button";

interface AdminLoadingSkeletonProps {
  count?: number;
  heightClassName?: string;
}

export function AdminLoadingSkeleton({
  count = 3,
  heightClassName = "h-32",
}: AdminLoadingSkeletonProps) {
  return (
    <div className="space-y-3.5" aria-busy="true" aria-live="polite">
      {Array.from({ length: count }, (_, index) => (
        <div
          key={index}
          className={`${heightClassName} animate-pulse rounded-2xl border border-warm-border bg-menu-card`}
        />
      ))}
    </div>
  );
}

interface AdminErrorCardProps {
  title: string;
  description?: string;
  onRetry: () => void;
}

export function AdminErrorCard({
  title,
  description = "Bir hata oluştu. Lütfen tekrar deneyin.",
  onRetry,
}: AdminErrorCardProps) {
  return (
    <div
      role="alert"
      className="rounded-2xl border border-warm-border bg-menu-card p-6 text-center"
    >
      <p className="m-0 font-serif text-lg font-semibold text-cocoa">{title}</p>
      <p className="m-0 mt-1 text-xs text-cocoa/70">{description}</p>
      <Button
        type="button"
        onClick={onRetry}
        className="mt-4 h-10 cursor-pointer rounded-full bg-baksan-red px-5 text-xs font-medium text-white hover:bg-baksan-red-pressed"
      >
        Tekrar dene
      </Button>
    </div>
  );
}

interface AdminEmptyCardProps {
  title: string;
  description: string;
}

export function AdminEmptyCard({ title, description }: AdminEmptyCardProps) {
  return (
    <div className="rounded-2xl border border-warm-border bg-menu-card p-6 text-center">
      <p className="m-0 font-serif text-lg font-semibold text-cocoa">{title}</p>
      <p className="m-0 mt-1 text-xs text-cocoa/70">{description}</p>
    </div>
  );
}
