import { useEffect, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

type ConfirmModalProps = {
  open: boolean;
  title: string;
  description: string;
  icon: ReactNode;
  confirmLabel: string;
  confirmingLabel?: string;
  cancelLabel?: string;
  isConfirming?: boolean;
  error?: string | null;
  onCancel: () => void;
  onConfirm: () => void;
};

export default function ConfirmModal({
  open,
  title,
  description,
  icon,
  confirmLabel,
  confirmingLabel,
  cancelLabel = "Vazgeç",
  isConfirming = false,
  error = null,
  onCancel,
  onConfirm,
}: ConfirmModalProps) {
  useEffect(() => {
    if (!open) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !isConfirming) {
        onCancel();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, isConfirming, onCancel]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-cocoa/40 px-4 backdrop-blur-[2px]"
      onClick={() => {
        if (!isConfirming) onCancel();
      }}
    >
      <Card
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-dialog-title"
        aria-describedby="confirm-dialog-desc"
        onClick={(event) => event.stopPropagation()}
        className="w-full max-w-sm rounded-2xl border border-warm-border bg-menu-card py-0 shadow-lg ring-0"
      >
        <CardContent className="p-6 text-center">
          <div
            className="mx-auto mb-3 grid size-11 place-items-center rounded-full border border-baksan-red/20 bg-baksan-red/10 text-baksan-red"
            aria-hidden="true"
          >
            {icon}
          </div>

          <h2
            id="confirm-dialog-title"
            className="m-0 font-serif text-xl font-semibold text-cocoa"
          >
            {title}
          </h2>
          <p
            id="confirm-dialog-desc"
            className="m-0 mt-2 text-xs leading-relaxed text-cocoa/75"
          >
            {description}
          </p>

          {error && (
            <p role="alert" className="m-0 mt-3 text-xs text-baksan-red">
              {error}
            </p>
          )}

          <div className="mt-6 flex items-center justify-end gap-2.5">
            <Button
              type="button"
              variant="outline"
              disabled={isConfirming}
              onClick={onCancel}
              className="h-10 flex-1 cursor-pointer rounded-full border-warm-border bg-warm-ivory/60 text-xs font-medium text-cocoa hover:bg-warm-border/40"
            >
              {cancelLabel}
            </Button>
            <Button
              type="button"
              disabled={isConfirming}
              aria-busy={isConfirming}
              onClick={onConfirm}
              className="h-10 flex-1 cursor-pointer rounded-full bg-baksan-red text-xs font-medium text-white hover:bg-baksan-red-pressed"
            >
              {isConfirming ? (confirmingLabel ?? confirmLabel) : confirmLabel}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
