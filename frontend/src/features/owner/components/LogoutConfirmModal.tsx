import { useEffect } from "react";
import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

type LogoutConfirmModalProps = {
  open: boolean;
  isLoggingOut: boolean;
  onCancel: () => void;
  onConfirm: () => void;
};

export default function LogoutConfirmModal({
  open,
  isLoggingOut,
  onCancel,
  onConfirm,
}: LogoutConfirmModalProps) {
  useEffect(() => {
    if (!open) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !isLoggingOut) {
        onCancel();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, isLoggingOut, onCancel]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-cocoa/40 px-4 backdrop-blur-[2px]"
      onClick={() => {
        if (!isLoggingOut) onCancel();
      }}
    >
      <Card
        role="dialog"
        aria-modal="true"
        aria-labelledby="logout-dialog-title"
        aria-describedby="logout-dialog-desc"
        onClick={(event) => event.stopPropagation()}
        className="w-full max-w-sm rounded-2xl border border-warm-border bg-menu-card py-0 shadow-lg ring-0"
      >
        <CardContent className="p-6 text-center">
          <div
            className="mx-auto mb-3 grid size-11 place-items-center rounded-full border border-baksan-red/20 bg-baksan-red/10 text-baksan-red"
            aria-hidden="true"
          >
            <LogOut className="size-5" />
          </div>

          <h2
            id="logout-dialog-title"
            className="m-0 font-serif text-xl font-semibold text-cocoa"
          >
            Çıkış yapmak istiyor musunuz?
          </h2>
          <p
            id="logout-dialog-desc"
            className="m-0 mt-2 text-xs leading-relaxed text-cocoa/75"
          >
            Oturumunuz kapatılacak ve tekrar giriş yapmanız gerekecektir.
          </p>

          <div className="mt-6 flex items-center justify-end gap-2.5">
            <Button
              type="button"
              variant="outline"
              disabled={isLoggingOut}
              onClick={onCancel}
              className="h-10 flex-1 cursor-pointer rounded-full border-warm-border bg-warm-ivory/60 text-xs font-medium text-cocoa hover:bg-warm-border/40"
            >
              Vazgeç
            </Button>
            <Button
              type="button"
              disabled={isLoggingOut}
              aria-busy={isLoggingOut}
              onClick={onConfirm}
              className="h-10 flex-1 cursor-pointer rounded-full bg-baksan-red text-xs font-medium text-white hover:bg-baksan-red-pressed"
            >
              {isLoggingOut ? "Çıkış yapılıyor..." : "Çıkış yap"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
