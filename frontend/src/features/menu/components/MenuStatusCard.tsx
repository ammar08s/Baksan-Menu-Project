import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

type MenuStatusCardProps = {
  eyebrow: string;
  title: string;
  description: string;
  icon: ReactNode;
  actionLabel?: string;
  onAction?: () => void;
};

export default function MenuStatusCard({
  eyebrow,
  title,
  description,
  icon,
  actionLabel,
  onAction,
}: MenuStatusCardProps) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <Card className="mx-auto max-w-md rounded-2xl border border-warm-border bg-menu-card py-0 shadow-none ring-0">
        <CardContent className="flex flex-col items-center px-6 py-10 text-center">
          <div
            className="mb-4 grid size-12 place-items-center rounded-full border border-warm-border bg-warm-ivory text-baksan-red"
            aria-hidden="true"
          >
            {icon}
          </div>
          <p className="m-0 text-[10px] font-bold tracking-[0.16em] text-baksan-gold uppercase">
            {eyebrow}
          </p>
          <h2 className="m-0 mt-2 font-serif text-2xl font-semibold tracking-tight text-cocoa">
            {title}
          </h2>
          <p className="m-0 mt-2.5 text-sm leading-relaxed text-cocoa/75">
            {description}
          </p>
          {actionLabel && onAction && (
            <Button
              type="button"
              onClick={onAction}
              className="mt-6 h-10 cursor-pointer rounded-full bg-baksan-red px-6 text-sm text-white hover:bg-baksan-red-pressed"
            >
              {actionLabel}
            </Button>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
